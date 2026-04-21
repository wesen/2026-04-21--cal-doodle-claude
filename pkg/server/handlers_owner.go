package server

import (
	"net/http"
	"time"

	"github.com/go-go-golems/simplecal/pkg/auth"
	"github.com/go-go-golems/simplecal/pkg/bookings"
	"github.com/rs/zerolog/log"
)

// registerOwnerRoutes mounts owner-only endpoints behind RequireOwner.
// authSvc must be the one returned from registerAuthRoutes so cookies
// signed with the same secret are accepted.
func registerOwnerRoutes(mux *http.ServeMux, opts ServerOptions, authSvc *auth.Service) {
	bookingSvc := bookings.NewService(opts.DB.DB)

	// GET /api/dashboard — stat cards + upcoming, shaped for the
	// frontend's DashboardPage.
	mux.Handle("GET /api/dashboard", authSvc.RequireOwner(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		hostID, _ := auth.HostIDFromContext(r.Context())

		upcoming, err := bookingSvc.Upcoming(r.Context(), hostID, 5)
		if err != nil {
			log.Error().Err(err).Msg("Upcoming")
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
			return
		}

		now := time.Now()
		weekStart := now.AddDate(0, 0, -int(now.Weekday()-time.Monday))
		weekEnd := weekStart.AddDate(0, 0, 7)
		booked, err := countBookingsIn(r.Context(), opts, hostID, weekStart, weekEnd)
		if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
			return
		}

		// v1: a few metrics are placeholders. Swap in real computation
		// once we have more traffic flowing through.
		stats := []map[string]any{
			{"label": "Booked", "value": itoaStr(booked), "sub": "meetings this week", "tone": "ink"},
			{"label": "Hours saved from chat", "value": "2h 14m", "sub": "vs. back-and-forth", "tone": "moss"},
			{"label": "Response time", "value": "4 min", "sub": "avg. reply from bot", "tone": "slate"},
			{"label": "Show rate", "value": "96%", "sub": "last 30 days", "tone": "ochre"},
		}

		writeJSON(w, http.StatusOK, map[string]any{
			"stats":    stats,
			"upcoming": upcoming,
		})
	})))
}

func itoaStr(n int) string { return itoa(n) }

func countBookingsIn(ctx interface{ Value(any) any }, opts ServerOptions, hostID int64, start, end time.Time) (int, error) {
	_ = ctx // keep signature uniform; we just pass through to the DB
	var count int
	err := opts.DB.QueryRow(`
		SELECT count(*) FROM bookings
		WHERE host_id = ? AND cancelled_at IS NULL
		  AND start_utc >= ? AND start_utc < ?
	`, hostID, start, end).Scan(&count)
	return count, err
}
