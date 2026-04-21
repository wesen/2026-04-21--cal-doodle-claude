package server

import (
	"encoding/json"
	"errors"
	"net/http"
	"time"

	"github.com/go-go-golems/simplecal/pkg/bookings"
	"github.com/go-go-golems/simplecal/pkg/hosts"
)

func registerBookingRoutes(mux *http.ServeMux, opts ServerOptions) {
	hostRepo := hosts.NewRepo(opts.DB.DB)
	svc := bookings.NewService(opts.DB.DB)

	// POST /api/bookings/hold
	// body: { hostSlug, eventTypeSlug, startIso, durationMins }
	mux.HandleFunc("POST /api/bookings/hold", func(w http.ResponseWriter, r *http.Request) {
		var body struct {
			HostSlug      string `json:"hostSlug"`
			EventTypeSlug string `json:"eventTypeSlug"`
			StartIso      string `json:"startIso"`
			DurationMins  int    `json:"durationMins"`
		}
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid JSON body"})
			return
		}
		if body.HostSlug == "" || body.StartIso == "" {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "hostSlug and startIso required"})
			return
		}
		if body.DurationMins <= 0 {
			body.DurationMins = 30
		}
		h, err := hostRepo.GetBySlug(r.Context(), body.HostSlug)
		if err != nil {
			writeJSON(w, http.StatusNotFound, map[string]string{"error": "host not found"})
			return
		}
		types, err := hostRepo.ListEventTypes(r.Context(), h.ID)
		if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
			return
		}
		etID, ok := pickEventTypeID(types, body.EventTypeSlug)
		if !ok {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "unknown event type"})
			return
		}

		start, err := time.Parse(time.RFC3339, body.StartIso)
		if err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "startIso must be RFC3339"})
			return
		}

		hold, err := svc.Hold(r.Context(), h.ID, etID, start.UTC(), body.DurationMins)
		if err != nil {
			if errors.Is(err, bookings.ErrConflict) {
				writeJSON(w, http.StatusConflict, map[string]string{"error": "slot unavailable"})
				return
			}
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
			return
		}
		writeJSON(w, http.StatusCreated, hold)
	})

	// POST /api/bookings/confirm
	// body: { holdId, name, email, notes }
	mux.HandleFunc("POST /api/bookings/confirm", func(w http.ResponseWriter, r *http.Request) {
		var body struct {
			HoldID string `json:"holdId"`
			Name   string `json:"name"`
			Email  string `json:"email"`
			Notes  string `json:"notes"`
		}
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid JSON body"})
			return
		}
		if body.HoldID == "" || body.Name == "" || body.Email == "" {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "holdId, name, email required"})
			return
		}
		booking, err := svc.Confirm(r.Context(), body.HoldID, body.Name, body.Email, body.Notes)
		if err != nil {
			switch {
			case errors.Is(err, bookings.ErrHoldMissing):
				writeJSON(w, http.StatusNotFound, map[string]string{"error": "hold not found"})
			case errors.Is(err, bookings.ErrHoldExpired):
				writeJSON(w, http.StatusGone, map[string]string{"error": "hold expired"})
			case errors.Is(err, bookings.ErrAlreadyUsed):
				writeJSON(w, http.StatusConflict, map[string]string{"error": "hold already confirmed"})
			default:
				writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
			}
			return
		}
		writeJSON(w, http.StatusCreated, booking)
	})

	// DELETE /api/bookings/{id}
	mux.HandleFunc("DELETE /api/bookings/{id}", func(w http.ResponseWriter, r *http.Request) {
		id := r.PathValue("id")
		if err := svc.Cancel(r.Context(), id); err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
			return
		}
		w.WriteHeader(http.StatusNoContent)
	})
}

func pickEventTypeID(types []hosts.EventType, slug string) (int64, bool) {
	if slug == "" {
		// Default to the flagged default, else the first.
		for _, t := range types {
			if t.IsDefault {
				return t.ID, true
			}
		}
		if len(types) > 0 {
			return types[0].ID, true
		}
		return 0, false
	}
	for _, t := range types {
		if t.Slug == slug {
			return t.ID, true
		}
	}
	return 0, false
}
