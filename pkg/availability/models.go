// Package availability owns the host's schedule: weekly hours, plain-english
// rules, and the ComputeProposals service that turns them into slots.
package availability

import "time"

// WeeklyHoursDay is one day's opening window for a host.
// DayOfWeek is 0=Monday … 6=Sunday (matches the frontend).
type WeeklyHoursDay struct {
	DayOfWeek int  `json:"day"`
	Enabled   bool `json:"enabled"`
	StartMin  int  `json:"startMin"` // minutes since midnight
	EndMin    int  `json:"endMin"`
}

// Rule is a user-authored availability constraint ("no meetings before 10am",
// "away Apr 28–May 2"). Tone is a display hint; Kind is soft|hard.
//
// Payload is an opaque JSON blob holding the parsed constraint. A null
// Payload means the rule hasn't been parsed yet and is ignored by
// ComputeProposals (but still stored for display).
type Rule struct {
	ID        int64     `json:"id"`
	Text      string    `json:"text"`
	Tone      string    `json:"tone"`
	Kind      string    `json:"kind"`
	Payload   string    `json:"-"` // JSON string, internal
	CreatedAt time.Time `json:"-"`
}

// Proposal is a single bookable window. The JSON shape matches the
// frontend's ProposalSlot exactly so the client can render without mapping.
// StartUtc/EndUtc are RFC3339 strings the frontend hands back to /api/bookings/hold.
type Proposal struct {
	Day      int     `json:"day"`  // 0..6, Monday-indexed
	Hour     float64 `json:"hour"` // hours offset from the calendar's first row (9 AM)
	Mins     int     `json:"mins"`
	Label    string  `json:"label"`
	Tone     string  `json:"tone,omitempty"`
	StartUtc string  `json:"startUtc"`
	EndUtc   string  `json:"endUtc"`
}
