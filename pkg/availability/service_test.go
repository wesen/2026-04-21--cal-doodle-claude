package availability

import (
	"context"
	"path/filepath"
	"testing"
	"time"

	simpledb "github.com/go-go-golems/simplecal/pkg/db"
	"github.com/go-go-golems/simplecal/pkg/hosts"
)

func openTestDB(t *testing.T) *simpledb.DB {
	t.Helper()
	d, err := simpledb.Open(filepath.Join(t.TempDir(), "av.db"))
	if err != nil {
		t.Fatalf("Open: %v", err)
	}
	t.Cleanup(func() { _ = d.Close() })
	if err := d.Migrate(context.Background()); err != nil {
		t.Fatalf("Migrate: %v", err)
	}
	return d
}

func shawnID(t *testing.T, d *simpledb.DB) int64 {
	t.Helper()
	h, err := hosts.NewRepo(d.DB).GetBySlug(context.Background(), "shawn")
	if err != nil {
		t.Fatalf("get shawn: %v", err)
	}
	return h.ID
}

func TestComputeProposals_Shawn30Min(t *testing.T) {
	d := openTestDB(t)
	svc := NewService(NewRepo(d.DB))

	// Monday April 20 2026 (matches frontend fixture week).
	weekStart := time.Date(2026, 4, 20, 0, 0, 0, 0, time.UTC)

	props, err := svc.ComputeProposals(context.Background(), ProposalQuery{
		HostID:       shawnID(t, d),
		WeekStart:    weekStart,
		DurationMins: 30,
	})
	if err != nil {
		t.Fatalf("ComputeProposals: %v", err)
	}

	// Shawn has 5 open days (Mon-Fri), each 09:00-17:00 → 8 hours → 16
	// half-hour starts minus 1 (can't start a 30-min slot at 16:30 because
	// end would be at 17:00 and dur fits — so actually 16 starts per day).
	// Re-check: window from 9:00 to 17:00, slot 30m, step 30m → starts at
	// 9:00, 9:30, …, 16:30 → 16 slots/day × 5 days = 80.
	if len(props) != 80 {
		t.Errorf("proposals = %d, want 80 (5 days × 16 half-hour slots)", len(props))
	}

	// Monday 9:00 should be day=0, hour=0.
	first := props[0]
	if first.Day != 0 || first.Hour != 0 || first.Mins != 30 {
		t.Errorf("first = %+v, want day=0 hour=0 mins=30", first)
	}
	if first.Label != "9:00 AM" {
		t.Errorf("first label = %q, want %q", first.Label, "9:00 AM")
	}
	// Friday 4:30 PM should be day=4, hour=7.5
	var found bool
	for _, p := range props {
		if p.Day == 4 && p.Hour == 7.5 {
			if p.Label != "4:30 PM" {
				t.Errorf("fri 4:30 label = %q, want %q", p.Label, "4:30 PM")
			}
			found = true
		}
	}
	if !found {
		t.Error("did not find Fri 4:30 PM proposal")
	}
}

func TestComputeProposals_SkipsWeekends(t *testing.T) {
	d := openTestDB(t)
	svc := NewService(NewRepo(d.DB))

	props, err := svc.ComputeProposals(context.Background(), ProposalQuery{
		HostID:       shawnID(t, d),
		WeekStart:    time.Date(2026, 4, 20, 0, 0, 0, 0, time.UTC),
		DurationMins: 30,
	})
	if err != nil {
		t.Fatalf("ComputeProposals: %v", err)
	}
	for _, p := range props {
		if p.Day == 5 || p.Day == 6 {
			t.Errorf("weekend proposal found: %+v", p)
		}
	}
}

func TestComputeProposals_RespectsBusy(t *testing.T) {
	d := openTestDB(t)
	svc := NewService(NewRepo(d.DB))

	weekStart := time.Date(2026, 4, 20, 0, 0, 0, 0, time.UTC)
	// Block out Wednesday 2:00 PM–2:30 PM.
	busyStart := time.Date(2026, 4, 22, 14, 0, 0, 0, time.UTC)
	busyEnd := busyStart.Add(30 * time.Minute)

	props, err := svc.ComputeProposals(context.Background(), ProposalQuery{
		HostID:       shawnID(t, d),
		WeekStart:    weekStart,
		DurationMins: 30,
		Busy:         []BusyInterval{{Start: busyStart, End: busyEnd}},
	})
	if err != nil {
		t.Fatalf("ComputeProposals: %v", err)
	}
	// Wednesday 2:00 PM = day=2, hour=5.0
	for _, p := range props {
		if p.Day == 2 && p.Hour == 5.0 {
			t.Errorf("busy slot still proposed: %+v", p)
		}
	}
}

func TestListRules(t *testing.T) {
	d := openTestDB(t)
	repo := NewRepo(d.DB)
	rules, err := repo.ListRules(context.Background(), shawnID(t, d))
	if err != nil {
		t.Fatalf("ListRules: %v", err)
	}
	if len(rules) != 5 {
		t.Errorf("rules = %d, want 5", len(rules))
	}
}

func TestAddRemoveRule(t *testing.T) {
	d := openTestDB(t)
	repo := NewRepo(d.DB)
	ctx := context.Background()
	hostID := shawnID(t, d)

	id, err := repo.AddRule(ctx, hostID, "no back-to-back calls tuesdays", "slate", "soft", "{}")
	if err != nil {
		t.Fatalf("AddRule: %v", err)
	}
	if id == 0 {
		t.Fatal("AddRule returned id=0")
	}
	if err := repo.RemoveRule(ctx, hostID, id); err != nil {
		t.Fatalf("RemoveRule: %v", err)
	}
	rules, _ := repo.ListRules(ctx, hostID)
	for _, r := range rules {
		if r.ID == id {
			t.Errorf("rule %d was not removed", id)
		}
	}
}
