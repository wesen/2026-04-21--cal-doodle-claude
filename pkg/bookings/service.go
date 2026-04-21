package bookings

import (
	"context"
	"crypto/rand"
	"database/sql"
	"encoding/hex"
	"errors"
	"fmt"
	"time"
)

// HoldDuration is how long a hold is valid before requiring Confirm.
const HoldDuration = 10 * time.Minute

// Errors surfaced by the service.
var (
	ErrConflict    = errors.New("slot conflicts with an existing booking or hold")
	ErrHoldExpired = errors.New("hold has expired")
	ErrHoldMissing = errors.New("hold not found")
	ErrAlreadyUsed = errors.New("hold has already been confirmed")
)

// Service wraps the bookings database tables.
type Service struct {
	db  *sql.DB
	now func() time.Time
}

// NewService returns a booking service. Pass a custom now for tests.
func NewService(db *sql.DB) *Service {
	return &Service{db: db, now: time.Now}
}

// WithNow overrides the clock (tests only).
func (s *Service) WithNow(now func() time.Time) *Service {
	s.now = now
	return s
}

// BusyIntervals returns all bookings and active (non-consumed, non-expired)
// holds between start..end — used to feed ComputeProposals and ensure the
// calendar doesn't propose slots that are already spoken for.
func (s *Service) BusyIntervals(ctx context.Context, hostID int64, start, end time.Time) ([][2]time.Time, error) {
	out := make([][2]time.Time, 0, 16)

	rows, err := s.db.QueryContext(ctx, `
		SELECT start_utc, end_utc FROM bookings
		WHERE host_id = ? AND cancelled_at IS NULL
		  AND start_utc < ? AND end_utc > ?
	`, hostID, end, start)
	if err != nil {
		return nil, err
	}
	for rows.Next() {
		var s0, e0 time.Time
		if err := rows.Scan(&s0, &e0); err != nil {
			rows.Close()
			return nil, err
		}
		out = append(out, [2]time.Time{s0, e0})
	}
	rows.Close()

	rows, err = s.db.QueryContext(ctx, `
		SELECT start_utc, end_utc FROM holds
		WHERE host_id = ? AND consumed_at IS NULL AND expires_at > ?
		  AND start_utc < ? AND end_utc > ?
	`, hostID, s.now(), end, start)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var s0, e0 time.Time
		if err := rows.Scan(&s0, &e0); err != nil {
			return nil, err
		}
		out = append(out, [2]time.Time{s0, e0})
	}
	return out, rows.Err()
}

// Hold acquires a 10-minute reservation on the given slot. Returns
// ErrConflict if a booking or an active hold already covers the slot.
func (s *Service) Hold(ctx context.Context, hostID, eventTypeID int64, start time.Time, durationMins int) (*Hold, error) {
	end := start.Add(time.Duration(durationMins) * time.Minute)

	conflict, err := s.hasConflict(ctx, hostID, start, end)
	if err != nil {
		return nil, err
	}
	if conflict {
		return nil, ErrConflict
	}

	id, err := randomULID()
	if err != nil {
		return nil, err
	}
	now := s.now()
	expires := now.Add(HoldDuration)

	if _, err := s.db.ExecContext(ctx, `
		INSERT INTO holds (id, host_id, event_type_id, start_utc, end_utc, expires_at)
		VALUES (?, ?, ?, ?, ?, ?)
	`, id, hostID, eventTypeID, start, end, expires); err != nil {
		return nil, fmt.Errorf("insert hold: %w", err)
	}
	return &Hold{
		ID:          id,
		HostID:      hostID,
		EventTypeID: eventTypeID,
		StartUTC:    start,
		EndUTC:      end,
		ExpiresAt:   expires,
	}, nil
}

// Confirm turns an active hold into a persisted booking.
func (s *Service) Confirm(ctx context.Context, holdID, name, email, notes string) (*Booking, error) {
	row := s.db.QueryRowContext(ctx, `
		SELECT host_id, event_type_id, start_utc, end_utc, expires_at, consumed_at
		FROM holds WHERE id = ?
	`, holdID)
	var h Hold
	var consumed sql.NullTime
	if err := row.Scan(&h.HostID, &h.EventTypeID, &h.StartUTC, &h.EndUTC, &h.ExpiresAt, &consumed); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrHoldMissing
		}
		return nil, err
	}
	if consumed.Valid {
		return nil, ErrAlreadyUsed
	}
	if s.now().After(h.ExpiresAt) {
		return nil, ErrHoldExpired
	}

	bookingID, err := randomULID()
	if err != nil {
		return nil, err
	}

	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	// Mark the hold consumed.
	if _, err := tx.ExecContext(ctx,
		`UPDATE holds SET consumed_at = ? WHERE id = ?`,
		s.now(), holdID,
	); err != nil {
		_ = tx.Rollback()
		return nil, err
	}
	// Persist the booking.
	if _, err := tx.ExecContext(ctx, `
		INSERT INTO bookings (id, host_id, event_type_id, hold_id, start_utc, end_utc, guest_name, guest_email, notes)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
	`, bookingID, h.HostID, h.EventTypeID, holdID, h.StartUTC, h.EndUTC, name, email, notes); err != nil {
		_ = tx.Rollback()
		return nil, err
	}
	if err := tx.Commit(); err != nil {
		return nil, err
	}

	return &Booking{
		ID:          bookingID,
		HostID:      h.HostID,
		EventTypeID: h.EventTypeID,
		StartUTC:    h.StartUTC,
		EndUTC:      h.EndUTC,
		GuestName:   name,
		GuestEmail:  email,
		Notes:       notes,
	}, nil
}

// Cancel marks a booking cancelled (soft delete).
func (s *Service) Cancel(ctx context.Context, bookingID string) error {
	_, err := s.db.ExecContext(ctx,
		`UPDATE bookings SET cancelled_at = ? WHERE id = ? AND cancelled_at IS NULL`,
		s.now(), bookingID,
	)
	return err
}

// Upcoming returns up to `limit` future bookings for a host, earliest first.
func (s *Service) Upcoming(ctx context.Context, hostID int64, limit int) ([]Booking, error) {
	if limit <= 0 {
		limit = 5
	}
	rows, err := s.db.QueryContext(ctx, `
		SELECT id, host_id, event_type_id, hold_id, start_utc, end_utc, guest_name, guest_email, notes, cancelled_at
		FROM bookings
		WHERE host_id = ? AND cancelled_at IS NULL AND start_utc > ?
		ORDER BY start_utc ASC
		LIMIT ?
	`, hostID, s.now(), limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var out []Booking
	for rows.Next() {
		var b Booking
		var holdID sql.NullString
		var cancelled sql.NullTime
		if err := rows.Scan(&b.ID, &b.HostID, &b.EventTypeID, &holdID, &b.StartUTC, &b.EndUTC,
			&b.GuestName, &b.GuestEmail, &b.Notes, &cancelled); err != nil {
			return nil, err
		}
		if holdID.Valid {
			v := holdID.String
			b.HoldID = &v
		}
		if cancelled.Valid {
			t := cancelled.Time
			b.CancelledAt = &t
		}
		out = append(out, b)
	}
	return out, rows.Err()
}

func (s *Service) hasConflict(ctx context.Context, hostID int64, start, end time.Time) (bool, error) {
	var count int
	if err := s.db.QueryRowContext(ctx, `
		SELECT count(*) FROM bookings
		WHERE host_id = ? AND cancelled_at IS NULL
		  AND start_utc < ? AND end_utc > ?
	`, hostID, end, start).Scan(&count); err != nil {
		return false, err
	}
	if count > 0 {
		return true, nil
	}
	if err := s.db.QueryRowContext(ctx, `
		SELECT count(*) FROM holds
		WHERE host_id = ? AND consumed_at IS NULL AND expires_at > ?
		  AND start_utc < ? AND end_utc > ?
	`, hostID, s.now(), end, start).Scan(&count); err != nil {
		return false, err
	}
	return count > 0, nil
}

// randomULID is a 26-char ULID-ish identifier (timestamp prefix + 80 bits
// entropy). Good enough for primary keys without pulling a ULID dep.
func randomULID() (string, error) {
	ts := make([]byte, 6)
	t := uint64(time.Now().UnixMilli())
	for i := 5; i >= 0; i-- {
		ts[i] = byte(t & 0xff)
		t >>= 8
	}
	rnd := make([]byte, 10)
	if _, err := rand.Read(rnd); err != nil {
		return "", err
	}
	return hex.EncodeToString(ts) + hex.EncodeToString(rnd), nil
}
