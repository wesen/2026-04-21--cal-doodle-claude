package server

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"strconv"
	"time"

	"github.com/go-go-golems/simplecal/pkg/availability"
	"github.com/go-go-golems/simplecal/pkg/bookings"
	"github.com/go-go-golems/simplecal/pkg/hosts"
)

func registerAvailabilityRoutes(mux *http.ServeMux, opts ServerOptions) {
	hostRepo := hosts.NewRepo(opts.DB.DB)
	repo := availability.NewRepo(opts.DB.DB)
	svc := availability.NewService(repo)
	bookingSvc := bookings.NewService(opts.DB.DB)

	// GET /api/availability?host=slug&week=YYYY-Www&dur=30
	// Returns proposals for the given week.
	mux.HandleFunc("GET /api/availability", func(w http.ResponseWriter, r *http.Request) {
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

		weekStart, err := parseWeek(r.URL.Query().Get("week"))
		if err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid week: " + err.Error()})
			return
		}

		dur := 30
		if s := r.URL.Query().Get("dur"); s != "" {
			n, err := strconv.Atoi(s)
			if err == nil && n > 0 && n <= 12*60 {
				dur = n
			}
		}

		weekEnd := weekStart.AddDate(0, 0, 7)
		busyIntervals, err := bookingSvc.BusyIntervals(r.Context(), h.ID, weekStart, weekEnd)
		if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
			return
		}
		busy := make([]availability.BusyInterval, len(busyIntervals))
		for i, iv := range busyIntervals {
			busy[i] = availability.BusyInterval{Start: iv[0], End: iv[1]}
		}

		props, err := svc.ComputeProposals(r.Context(), availability.ProposalQuery{
			HostID:       h.ID,
			WeekStart:    weekStart,
			DurationMins: dur,
			Busy:         busy,
		})
		if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
			return
		}
		writeJSON(w, http.StatusOK, props)
	})

	// GET /api/availability/hours?host=slug
	mux.HandleFunc("GET /api/availability/hours", func(w http.ResponseWriter, r *http.Request) {
		slug := r.URL.Query().Get("host")
		if slug == "" {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "host query param required"})
			return
		}
		h, err := hostRepo.GetBySlug(r.Context(), slug)
		if err != nil {
			writeJSON(w, http.StatusNotFound, map[string]string{"error": "host not found"})
			return
		}
		hours, err := repo.GetWeeklyHours(r.Context(), h.ID)
		if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
			return
		}
		writeJSON(w, http.StatusOK, hours)
	})

	// GET /api/availability/rules?host=slug
	mux.HandleFunc("GET /api/availability/rules", func(w http.ResponseWriter, r *http.Request) {
		slug := r.URL.Query().Get("host")
		if slug == "" {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "host query param required"})
			return
		}
		h, err := hostRepo.GetBySlug(r.Context(), slug)
		if err != nil {
			writeJSON(w, http.StatusNotFound, map[string]string{"error": "host not found"})
			return
		}
		rules, err := repo.ListRules(r.Context(), h.ID)
		if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
			return
		}
		writeJSON(w, http.StatusOK, rules)
	})

	// POST /api/availability/rules?host=slug  { text, tone, kind }
	mux.HandleFunc("POST /api/availability/rules", func(w http.ResponseWriter, r *http.Request) {
		slug := r.URL.Query().Get("host")
		if slug == "" {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "host query param required"})
			return
		}
		h, err := hostRepo.GetBySlug(r.Context(), slug)
		if err != nil {
			writeJSON(w, http.StatusNotFound, map[string]string{"error": "host not found"})
			return
		}
		var body struct {
			Text string `json:"text"`
			Tone string `json:"tone"`
			Kind string `json:"kind"`
		}
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid JSON body"})
			return
		}
		if body.Text == "" {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "text required"})
			return
		}
		if body.Tone == "" {
			body.Tone = "slate"
		}
		if body.Kind == "" {
			body.Kind = "soft"
		}
		id, err := repo.AddRule(r.Context(), h.ID, body.Text, body.Tone, body.Kind, "{}")
		if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
			return
		}
		writeJSON(w, http.StatusCreated, map[string]any{
			"id":   id,
			"text": body.Text,
			"tone": body.Tone,
			"kind": body.Kind,
		})
	})

	// DELETE /api/availability/rules/{id}?host=slug
	mux.HandleFunc("DELETE /api/availability/rules/{id}", func(w http.ResponseWriter, r *http.Request) {
		slug := r.URL.Query().Get("host")
		if slug == "" {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "host query param required"})
			return
		}
		h, err := hostRepo.GetBySlug(r.Context(), slug)
		if err != nil {
			writeJSON(w, http.StatusNotFound, map[string]string{"error": "host not found"})
			return
		}
		ruleID, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
		if err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid rule id"})
			return
		}
		if err := repo.RemoveRule(r.Context(), h.ID, ruleID); err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
			return
		}
		w.WriteHeader(http.StatusNoContent)
	})
}

// parseWeek accepts "2026-W17" (ISO 8601 week date) or "" (= current week)
// and returns the Monday 00:00 UTC start of that week.
func parseWeek(s string) (time.Time, error) {
	if s == "" {
		return mondayOf(time.Now().UTC()), nil
	}
	var year, week int
	if _, err := fmt.Sscanf(s, "%d-W%d", &year, &week); err != nil {
		return time.Time{}, fmt.Errorf("expected YYYY-Www, got %q: %w", s, err)
	}
	if week < 1 || week > 53 {
		return time.Time{}, fmt.Errorf("week out of range: %d", week)
	}
	// ISO 8601: week 1 is the week containing the first Thursday of the
	// year. Start from January 4 (always in week 1), walk back to Monday.
	jan4 := time.Date(year, 1, 4, 0, 0, 0, 0, time.UTC)
	wd := int(jan4.Weekday())
	if wd == 0 {
		wd = 7
	}
	mondayOfWeek1 := jan4.AddDate(0, 0, -(wd - 1))
	return mondayOfWeek1.AddDate(0, 0, (week-1)*7), nil
}

func mondayOf(t time.Time) time.Time {
	wd := int(t.Weekday())
	if wd == 0 { // Sunday
		wd = 7
	}
	t = t.Add(time.Duration(-(wd-1)*24) * time.Hour)
	y, m, d := t.Date()
	return time.Date(y, m, d, 0, 0, 0, 0, time.UTC)
}
