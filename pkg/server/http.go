// Package server wires the simplecal HTTP server: API routes, magic-link
// auth, and the embedded SPA (with an optional dev-proxy fallback).
package server

import (
	"context"
	"errors"
	"net/http"
	"time"

	simpleconfig "github.com/go-go-golems/simplecal/pkg/config"
	simpledb "github.com/go-go-golems/simplecal/pkg/db"
	"github.com/rs/zerolog/log"
)

// ServerOptions are the inputs required to boot the HTTP server.
type ServerOptions struct {
	Host            string
	Port            int
	Version         string
	BackendSettings *simpleconfig.Settings
	DB              *simpledb.DB
	StartedAt       time.Time
}

// Run starts the HTTP server and blocks until ctx is cancelled or the server
// returns an error. It listens on Host:Port and shuts down gracefully on
// context cancellation (Ctrl-C, SIGTERM).
func Run(ctx context.Context, opts ServerOptions) error {
	mux, err := newMux(opts)
	if err != nil {
		return err
	}

	addr := formatAddr(opts.Host, opts.Port)
	srv := &http.Server{
		Addr:              addr,
		Handler:           mux,
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       30 * time.Second,
		WriteTimeout:      120 * time.Second,
		IdleTimeout:       2 * time.Minute,
	}

	errCh := make(chan error, 1)
	go func() {
		log.Info().Str("addr", addr).Str("version", opts.Version).Msg("simplecal listening")
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			errCh <- err
			return
		}
		errCh <- nil
	}()

	select {
	case <-ctx.Done():
		log.Info().Msg("shutdown signal received, draining")
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		if err := srv.Shutdown(shutdownCtx); err != nil {
			return err
		}
		return nil
	case err := <-errCh:
		return err
	}
}

func formatAddr(host string, port int) string {
	return host + ":" + itoa(port)
}

// itoa avoids pulling strconv just for the common case; inlined for clarity.
func itoa(n int) string {
	if n == 0 {
		return "0"
	}
	neg := n < 0
	if neg {
		n = -n
	}
	buf := [20]byte{}
	i := len(buf)
	for n > 0 {
		i--
		buf[i] = byte('0' + n%10)
		n /= 10
	}
	if neg {
		i--
		buf[i] = '-'
	}
	return string(buf[i:])
}
