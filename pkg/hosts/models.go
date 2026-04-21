// Package hosts exposes the host profile and event-type domain.
package hosts

import "time"

// Host is the meeting owner — the person receiving bookings.
type Host struct {
	ID        int64     `json:"-"`
	Slug      string    `json:"slug"`
	Name      string    `json:"name"`
	Email     string    `json:"email"`
	Initial   string    `json:"initial"`
	Timezone  string    `json:"timezone"`
	Blurb     string    `json:"blurb,omitempty"`
	CreatedAt time.Time `json:"-"`
}

// EventType is one bookable kind of meeting (Quick chat, Deep dive, …).
// Tone is a display hint matching the frontend's accent palette.
type EventType struct {
	ID           int64  `json:"-"`
	HostID       int64  `json:"-"`
	Slug         string `json:"slug"`
	Name         string `json:"name"`
	Description  string `json:"description"`
	DurationMins int    `json:"durationMins"`
	Tone         string `json:"tone"`
	Location     string `json:"location"`
	IsDefault    bool   `json:"isDefault"`
}
