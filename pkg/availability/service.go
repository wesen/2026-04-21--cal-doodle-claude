package availability

import (
	"context"
	"fmt"
	"time"
)

// Service wraps the availability repository with computation logic.
type Service struct {
	Repo *Repo
}

func NewService(r *Repo) *Service { return &Service{Repo: r} }

// ProposalQuery parametrises a ComputeProposals call.
type ProposalQuery struct {
	HostID       int64
	WeekStart    time.Time // Monday 00:00 local time, usually host's timezone
	FirstHour    int       // calendar's first visible hour, default 9 (9 AM)
	LastHour     int       // calendar's last visible hour, default 18 (6 PM)
	DurationMins int       // desired meeting length
	Tone         string    // cosmetic; stamped on every proposal
	Busy         []BusyInterval
}

// BusyInterval is a time range that's already booked. Proposals overlapping
// any busy interval are skipped.
type BusyInterval struct {
	Start time.Time
	End   time.Time
}

// ComputeProposals returns every open slot of DurationMins within the week,
// aligned to the half-hour, honouring weekly hours and existing bookings.
//
// The output is already in frontend-ready shape (`Day` 0..6 Monday-indexed,
// `Hour` as float hours offset from `FirstHour`).
func (s *Service) ComputeProposals(ctx context.Context, q ProposalQuery) ([]Proposal, error) {
	if q.DurationMins <= 0 {
		q.DurationMins = 30
	}
	if q.FirstHour == 0 {
		q.FirstHour = 9
	}
	if q.LastHour == 0 {
		q.LastHour = 18
	}
	if q.Tone == "" {
		q.Tone = "coral"
	}

	hours, err := s.Repo.GetWeeklyHours(ctx, q.HostID)
	if err != nil {
		return nil, err
	}

	var out []Proposal
	for _, d := range hours {
		if !d.Enabled {
			continue
		}
		dayStart := q.WeekStart.AddDate(0, 0, d.DayOfWeek)
		windows := dayWindows(d, q.FirstHour, q.LastHour, q.DurationMins)
		for _, w := range windows {
			start := dayStart.Add(time.Duration(w.startMin) * time.Minute)
			end := start.Add(time.Duration(q.DurationMins) * time.Minute)

			if overlapsAny(start, end, q.Busy) {
				continue
			}

			hour := float64(w.startMin)/60 - float64(q.FirstHour)
			label := formatClock(w.startMin)
			out = append(out, Proposal{
				Day:      d.DayOfWeek,
				Hour:     hour,
				Mins:     q.DurationMins,
				Label:    label,
				Tone:     q.Tone,
				StartUtc: start.UTC().Format(time.RFC3339),
				EndUtc:   end.UTC().Format(time.RFC3339),
			})
		}
	}
	return out, nil
}

type window struct {
	startMin int
}

// dayWindows yields half-hour-aligned start times inside [firstHour*60,
// lastHour*60) that fit a DurationMins slot and fall inside the host's
// weekly hours [StartMin, EndMin). Alignment is every 30 min.
func dayWindows(d WeeklyHoursDay, firstHour, lastHour, dur int) []window {
	const align = 30
	lower := max(d.StartMin, firstHour*60)
	upper := min(d.EndMin, lastHour*60) - dur
	if upper < lower {
		return nil
	}
	start := lower
	if m := start % align; m != 0 {
		start += align - m
	}
	var out []window
	for t := start; t <= upper; t += align {
		out = append(out, window{startMin: t})
	}
	return out
}

func overlapsAny(start, end time.Time, busy []BusyInterval) bool {
	for _, b := range busy {
		if start.Before(b.End) && b.Start.Before(end) {
			return true
		}
	}
	return false
}

func formatClock(mins int) string {
	h := mins / 60
	m := mins % 60
	ampm := "AM"
	hh := h
	if h == 0 {
		hh = 12
	} else if h == 12 {
		ampm = "PM"
	} else if h > 12 {
		hh = h - 12
		ampm = "PM"
	}
	if m == 0 {
		return fmt.Sprintf("%d:00 %s", hh, ampm)
	}
	return fmt.Sprintf("%d:%02d %s", hh, m, ampm)
}
