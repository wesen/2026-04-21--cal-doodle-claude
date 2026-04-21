package auth

import (
	"context"
	"errors"
	"net/http"
)

type ctxKey struct{}

var hostIDKey ctxKey

// HostIDFromContext returns the authenticated host id on a request context,
// or (0, false) if the request is unauthenticated.
func HostIDFromContext(ctx context.Context) (int64, bool) {
	v, ok := ctx.Value(hostIDKey).(int64)
	return v, ok
}

// RequireOwner wraps next with a middleware that rejects unauthenticated
// requests (401) and stashes the host id in the request context when valid.
func (s *Service) RequireOwner(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		cookie, err := r.Cookie(SessionCookieName)
		if err != nil {
			http.Error(w, `{"error":"unauthenticated"}`, http.StatusUnauthorized)
			return
		}
		hostID, err := s.SessionHost(r.Context(), cookie.Value)
		if err != nil {
			if errors.Is(err, ErrSessionExpired) {
				s.ClearCookie(w)
			}
			http.Error(w, `{"error":"unauthenticated"}`, http.StatusUnauthorized)
			return
		}
		ctx := context.WithValue(r.Context(), hostIDKey, hostID)
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}
