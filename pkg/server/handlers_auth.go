package server

import (
	"encoding/json"
	"errors"
	"net/http"

	"github.com/go-go-golems/simplecal/pkg/auth"
)

// registerAuthRoutes mounts the magic-link flow and returns the auth Service
// so other packages can use the RequireOwner middleware.
func registerAuthRoutes(mux *http.ServeMux, opts ServerOptions) *auth.Service {
	secret := opts.BackendSettings.SessionSecret
	if secret == "" {
		// Dev fallback — a fixed, low-entropy secret so cookies survive
		// restarts while the operator hasn't configured SESSION_SECRET.
		secret = "simplecal-dev-session-secret"
	}
	svc := auth.NewService(opts.DB.DB, auth.NewLogMailer(), secret, opts.BackendSettings.PublicBaseURL)

	// POST /api/auth/magic-link { email }
	mux.HandleFunc("POST /api/auth/magic-link", func(w http.ResponseWriter, r *http.Request) {
		var body struct {
			Email string `json:"email"`
		}
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid JSON body"})
			return
		}
		if body.Email == "" {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "email required"})
			return
		}
		if err := svc.IssueMagicLink(r.Context(), body.Email); err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
			return
		}
		// Always 200, even if the email doesn't exist — don't leak existence.
		writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
	})

	// GET /api/auth/verify?token=…
	// Consumes the token, sets the session cookie, redirects to /.
	mux.HandleFunc("GET /api/auth/verify", func(w http.ResponseWriter, r *http.Request) {
		token := r.URL.Query().Get("token")
		if token == "" {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "token required"})
			return
		}
		_, sessionID, err := svc.VerifyMagicLink(r.Context(), token)
		if err != nil {
			status := http.StatusBadRequest
			switch {
			case errors.Is(err, auth.ErrTokenUnknown):
				status = http.StatusNotFound
			case errors.Is(err, auth.ErrTokenExpired):
				status = http.StatusGone
			case errors.Is(err, auth.ErrTokenConsumed):
				status = http.StatusConflict
			}
			writeJSON(w, status, map[string]string{"error": err.Error()})
			return
		}
		svc.SetCookie(w, sessionID)
		http.Redirect(w, r, "/admin", http.StatusSeeOther)
	})

	// GET /api/auth/me  (behind RequireOwner)
	mux.Handle("GET /api/auth/me", svc.RequireOwner(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		hostID, _ := auth.HostIDFromContext(r.Context())
		writeJSON(w, http.StatusOK, map[string]any{
			"hostId": hostID,
		})
	})))

	// POST /api/auth/logout
	mux.HandleFunc("POST /api/auth/logout", func(w http.ResponseWriter, r *http.Request) {
		if cookie, err := r.Cookie(auth.SessionCookieName); err == nil {
			_ = svc.DestroySession(r.Context(), cookie.Value)
		}
		svc.ClearCookie(w)
		writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
	})

	return svc
}
