package server

import (
	"encoding/json"
	"net/http"
	"time"

	"github.com/rs/zerolog/log"
)

// newMux builds the root http.Handler with all routes mounted.
func newMux(opts ServerOptions) (http.Handler, error) {
	mux := http.NewServeMux()

	// API — versioned implicitly under /api; no prefix stripping.
	mux.HandleFunc("GET /api/health", handleHealth(opts))
	if opts.DB != nil {
		registerPublicRoutes(mux, opts)
		registerAvailabilityRoutes(mux, opts)
		registerBookingRoutes(mux, opts)
		authSvc := registerAuthRoutes(mux, opts)
		registerOwnerRoutes(mux, opts, authSvc)
	}
	registerChatRoute(mux, opts)

	// SPA fallback (index.html + assets + dev proxy). Registered last so
	// explicit /api/* above wins. Serving "/" catches everything that isn't
	// an API route.
	spa, err := newSPAHandler(opts)
	if err != nil {
		return nil, err
	}
	mux.Handle("/", spa)

	return withRequestLogging(mux), nil
}

// handleHealth returns simple liveness info useful for probes and the
// frontend's splash screen.
func handleHealth(opts ServerOptions) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		payload := map[string]any{
			"service":   "simplecal",
			"version":   opts.Version,
			"startedAt": opts.StartedAt,
			"uptime":    time.Since(opts.StartedAt).String(),
		}
		writeJSON(w, http.StatusOK, payload)
	}
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	enc := json.NewEncoder(w)
	enc.SetEscapeHTML(false)
	if err := enc.Encode(v); err != nil {
		log.Warn().Err(err).Msg("failed to write JSON response")
	}
}

// withRequestLogging wraps a handler in a zerolog access log.
func withRequestLogging(h http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		rw := &statusRecorder{ResponseWriter: w, status: http.StatusOK}
		h.ServeHTTP(rw, r)
		log.Info().
			Str("method", r.Method).
			Str("path", r.URL.Path).
			Int("status", rw.status).
			Dur("took", time.Since(start)).
			Msg("http")
	})
}

type statusRecorder struct {
	http.ResponseWriter
	status int
}

func (s *statusRecorder) WriteHeader(status int) {
	s.status = status
	s.ResponseWriter.WriteHeader(status)
}
