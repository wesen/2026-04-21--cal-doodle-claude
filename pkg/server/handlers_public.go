package server

import (
	"errors"
	"net/http"

	"github.com/go-go-golems/simplecal/pkg/hosts"
)

// registerPublicRoutes mounts the unauthenticated JSON API.
func registerPublicRoutes(mux *http.ServeMux, opts ServerOptions) {
	hostRepo := hosts.NewRepo(opts.DB.DB)

	mux.HandleFunc("GET /api/host/{slug}", func(w http.ResponseWriter, r *http.Request) {
		slug := r.PathValue("slug")
		h, err := hostRepo.GetBySlug(r.Context(), slug)
		if err != nil {
			if errors.Is(err, hosts.ErrNotFound) {
				writeJSON(w, http.StatusNotFound, map[string]string{"error": "host not found"})
				return
			}
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
			return
		}
		writeJSON(w, http.StatusOK, h)
	})

	mux.HandleFunc("GET /api/event-types", func(w http.ResponseWriter, r *http.Request) {
		slug := r.URL.Query().Get("host")
		if slug == "" {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "host query param required"})
			return
		}
		h, err := hostRepo.GetBySlug(r.Context(), slug)
		if err != nil {
			if errors.Is(err, hosts.ErrNotFound) {
				writeJSON(w, http.StatusNotFound, map[string]string{"error": "host not found"})
				return
			}
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
			return
		}
		types, err := hostRepo.ListEventTypes(r.Context(), h.ID)
		if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
			return
		}
		writeJSON(w, http.StatusOK, types)
	})
}
