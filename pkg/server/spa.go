package server

import (
	"errors"
	"io/fs"
	"net/http"
	"net/http/httputil"
	"net/url"
	"strings"

	simpleweb "github.com/go-go-golems/simplecal/pkg/web"
	"github.com/rs/zerolog/log"
)

// newSPAHandler returns the handler for all non-API paths.
//
// Precedence:
//  1. If FrontendDevProxyURL is set, proxy everything there (Vite dev).
//  2. Else if the embedded dist has an index.html, serve the SPA with
//     client-side routing fallback (any missing asset serves index.html).
//  3. Else return a 503 with a helpful hint.
func newSPAHandler(opts ServerOptions) (http.Handler, error) {
	if url := opts.BackendSettings.FrontendDevProxyURL; url != "" {
		log.Info().Str("url", url).Msg("proxying frontend to dev server")
		return newDevProxy(url)
	}

	if simpleweb.HasIndex() {
		log.Info().Msg("serving embedded SPA")
		return newEmbeddedSPA(), nil
	}

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		http.Error(w,
			"simplecal: frontend is not embedded and no --frontend-dev-proxy-url set.\n"+
				"Either run `cd web && npm run build && go generate ./pkg/web && go build ./cmd/simplecal`,\n"+
				"or start `npm run dev` and pass --frontend-dev-proxy-url http://127.0.0.1:5173.",
			http.StatusServiceUnavailable)
	}), nil //nolint:nilerr
}

func newDevProxy(target string) (http.Handler, error) {
	u, err := url.Parse(target)
	if err != nil {
		return nil, err
	}
	proxy := httputil.NewSingleHostReverseProxy(u)
	proxy.ErrorHandler = func(w http.ResponseWriter, r *http.Request, err error) {
		log.Warn().Err(err).Str("path", r.URL.Path).Msg("dev proxy error")
		http.Error(w, "dev proxy unreachable: "+err.Error(), http.StatusBadGateway)
	}
	return proxy, nil
}

func newEmbeddedSPA() http.Handler {
	dist := simpleweb.PublicFS()
	fileServer := http.FileServer(http.FS(dist))
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// Strip leading slash so fs.Stat can check it.
		reqPath := strings.TrimPrefix(r.URL.Path, "/")
		if reqPath == "" {
			serveIndex(dist, w, r)
			return
		}
		if _, err := fs.Stat(dist, reqPath); err == nil {
			fileServer.ServeHTTP(w, r)
			return
		} else if !errors.Is(err, fs.ErrNotExist) {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		// Unknown path — client-side route. Serve index.html so the SPA
		// can pick it up.
		serveIndex(dist, w, r)
	})
}

func serveIndex(dist fs.FS, w http.ResponseWriter, _ *http.Request) {
	data, err := fs.ReadFile(dist, "index.html")
	if err != nil {
		http.Error(w, "index.html not found in embed", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	_, _ = w.Write(data)
}
