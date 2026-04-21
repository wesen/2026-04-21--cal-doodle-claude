package bookings

import (
	"context"
	"errors"
	"path/filepath"
	"testing"
	"time"

	simpledb "github.com/go-go-golems/simplecal/pkg/db"
	"github.com/go-go-golems/simplecal/pkg/hosts"
)

func setup(t *testing.T) (*Service, int64, int64) {
	t.Helper()
	d, err := simpledb.Open(filepath.Join(t.TempDir(), "bookings.db"))
	if err != nil {
		t.Fatalf("Open: %v", err)
	}
	t.Cleanup(func() { _ = d.Close() })
	if err := d.Migrate(context.Background()); err != nil {
		t.Fatalf("Migrate: %v", err)
	}

	hostRepo := hosts.NewRepo(d.DB)
	h, err := hostRepo.GetBySlug(context.Background(), "shawn")
	if err != nil {
		t.Fatalf("GetBySlug: %v", err)
	}
	types, err := hostRepo.ListEventTypes(context.Background(), h.ID)
	if err != nil {
		t.Fatalf("ListEventTypes: %v", err)
	}

	return NewService(d.DB), h.ID, types[0].ID
}

func mustTime(t *testing.T, s string) time.Time {
	t.Helper()
	tm, err := time.Parse(time.RFC3339, s)
	if err != nil {
		t.Fatalf("parse time: %v", err)
	}
	return tm
}

func TestHoldAndConfirm(t *testing.T) {
	svc, hostID, eventTypeID := setup(t)
	ctx := context.Background()
	start := mustTime(t, "2026-04-24T17:00:00Z")

	hold, err := svc.Hold(ctx, hostID, eventTypeID, start, 30)
	if err != nil {
		t.Fatalf("Hold: %v", err)
	}
	if hold.ID == "" {
		t.Fatal("empty hold id")
	}
	if !hold.ExpiresAt.After(time.Now()) {
		t.Errorf("expiresAt not in future: %v", hold.ExpiresAt)
	}

	b, err := svc.Confirm(ctx, hold.ID, "Marta Reyes", "marta@studio.co", "review")
	if err != nil {
		t.Fatalf("Confirm: %v", err)
	}
	if b.GuestName != "Marta Reyes" || b.GuestEmail != "marta@studio.co" {
		t.Errorf("booking = %+v", b)
	}
	if !b.StartUTC.Equal(start) {
		t.Errorf("startUTC = %v, want %v", b.StartUTC, start)
	}
}

func TestHoldConflict(t *testing.T) {
	svc, hostID, eventTypeID := setup(t)
	ctx := context.Background()
	start := mustTime(t, "2026-04-24T17:00:00Z")

	if _, err := svc.Hold(ctx, hostID, eventTypeID, start, 30); err != nil {
		t.Fatalf("first Hold: %v", err)
	}
	// Second hold on same slot must conflict.
	_, err := svc.Hold(ctx, hostID, eventTypeID, start, 30)
	if !errors.Is(err, ErrConflict) {
		t.Fatalf("second Hold err = %v, want ErrConflict", err)
	}
}

func TestHoldExpiresAllowsRehold(t *testing.T) {
	svc, hostID, eventTypeID := setup(t)
	ctx := context.Background()
	start := mustTime(t, "2026-04-24T17:00:00Z")

	if _, err := svc.Hold(ctx, hostID, eventTypeID, start, 30); err != nil {
		t.Fatal(err)
	}
	// Advance the clock past expiry.
	svc.WithNow(func() time.Time { return time.Now().Add(HoldDuration + time.Minute) })
	if _, err := svc.Hold(ctx, hostID, eventTypeID, start, 30); err != nil {
		t.Errorf("re-hold after expiry: %v", err)
	}
}

func TestConfirmExpiredHold(t *testing.T) {
	svc, hostID, eventTypeID := setup(t)
	ctx := context.Background()
	start := mustTime(t, "2026-04-24T17:00:00Z")

	hold, err := svc.Hold(ctx, hostID, eventTypeID, start, 30)
	if err != nil {
		t.Fatal(err)
	}
	svc.WithNow(func() time.Time { return time.Now().Add(HoldDuration + time.Minute) })
	_, err = svc.Confirm(ctx, hold.ID, "M", "m@x.com", "")
	if !errors.Is(err, ErrHoldExpired) {
		t.Errorf("err = %v, want ErrHoldExpired", err)
	}
}

func TestConfirmUnknownHold(t *testing.T) {
	svc, _, _ := setup(t)
	_, err := svc.Confirm(context.Background(), "nonexistent", "M", "m@x.com", "")
	if !errors.Is(err, ErrHoldMissing) {
		t.Errorf("err = %v, want ErrHoldMissing", err)
	}
}

func TestDoubleConfirm(t *testing.T) {
	svc, hostID, eventTypeID := setup(t)
	ctx := context.Background()
	start := mustTime(t, "2026-04-24T17:00:00Z")

	hold, err := svc.Hold(ctx, hostID, eventTypeID, start, 30)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := svc.Confirm(ctx, hold.ID, "M", "m@x.com", ""); err != nil {
		t.Fatal(err)
	}
	_, err = svc.Confirm(ctx, hold.ID, "M", "m@x.com", "")
	if !errors.Is(err, ErrAlreadyUsed) {
		t.Errorf("err = %v, want ErrAlreadyUsed", err)
	}
}

func TestConfirmedBookingBlocksNewHold(t *testing.T) {
	svc, hostID, eventTypeID := setup(t)
	ctx := context.Background()
	start := mustTime(t, "2026-04-24T17:00:00Z")

	hold, err := svc.Hold(ctx, hostID, eventTypeID, start, 30)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := svc.Confirm(ctx, hold.ID, "M", "m@x.com", ""); err != nil {
		t.Fatal(err)
	}

	// Even without an active hold, the persisted booking should block
	// the slot.
	_, err = svc.Hold(ctx, hostID, eventTypeID, start, 30)
	if !errors.Is(err, ErrConflict) {
		t.Errorf("err = %v, want ErrConflict", err)
	}
}

func TestBusyIntervalsIncludesBookings(t *testing.T) {
	svc, hostID, eventTypeID := setup(t)
	ctx := context.Background()
	start := mustTime(t, "2026-04-24T17:00:00Z")

	hold, err := svc.Hold(ctx, hostID, eventTypeID, start, 30)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := svc.Confirm(ctx, hold.ID, "M", "m@x.com", ""); err != nil {
		t.Fatal(err)
	}

	intervals, err := svc.BusyIntervals(ctx, hostID,
		mustTime(t, "2026-04-20T00:00:00Z"),
		mustTime(t, "2026-04-27T00:00:00Z"))
	if err != nil {
		t.Fatal(err)
	}
	if len(intervals) != 1 {
		t.Fatalf("intervals = %d, want 1", len(intervals))
	}
	if !intervals[0][0].Equal(start) {
		t.Errorf("start = %v, want %v", intervals[0][0], start)
	}
}

func TestUpcomingBookings(t *testing.T) {
	svc, hostID, eventTypeID := setup(t)
	ctx := context.Background()

	for _, ts := range []string{
		"2026-04-24T17:00:00Z",
		"2026-04-25T11:00:00Z",
		"2026-04-26T15:00:00Z",
	} {
		start := mustTime(t, ts)
		hold, err := svc.Hold(ctx, hostID, eventTypeID, start, 30)
		if err != nil {
			t.Fatal(err)
		}
		if _, err := svc.Confirm(ctx, hold.ID, "M", "m@x.com", ""); err != nil {
			t.Fatal(err)
		}
	}
	// Pin "now" before the earliest booking so Upcoming finds them all.
	svc.WithNow(func() time.Time { return mustTime(t, "2026-04-20T00:00:00Z") })

	up, err := svc.Upcoming(ctx, hostID, 10)
	if err != nil {
		t.Fatal(err)
	}
	if len(up) != 3 {
		t.Fatalf("upcoming = %d, want 3", len(up))
	}
	if up[0].StartUTC.After(up[1].StartUTC) {
		t.Errorf("upcoming not sorted: %v then %v", up[0].StartUTC, up[1].StartUTC)
	}
}
