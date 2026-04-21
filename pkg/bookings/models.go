// Package bookings owns holds (10-min reservations) and confirmed bookings.
package bookings

import "time"

// Hold is a temporary reservation preventing other guests from booking the
// same slot while one guest fills in their details. Expires after ~10 min.
type Hold struct {
	ID          string    `json:"holdId"`
	HostID      int64     `json:"-"`
	EventTypeID int64     `json:"-"`
	StartUTC    time.Time `json:"startUtc"`
	EndUTC      time.Time `json:"endUtc"`
	ExpiresAt   time.Time `json:"expiresAt"`
	ConsumedAt  *time.Time `json:"-"`
}

// Booking is a confirmed meeting.
type Booking struct {
	ID          string     `json:"id"`
	HostID      int64      `json:"-"`
	EventTypeID int64      `json:"-"`
	HoldID      *string    `json:"-"`
	StartUTC    time.Time  `json:"startUtc"`
	EndUTC      time.Time  `json:"endUtc"`
	GuestName   string     `json:"name"`
	GuestEmail  string     `json:"email"`
	Notes       string     `json:"notes,omitempty"`
	CancelledAt *time.Time `json:"cancelledAt,omitempty"`
}
