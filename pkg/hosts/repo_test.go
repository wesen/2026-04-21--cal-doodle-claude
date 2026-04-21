package hosts

import (
	"context"
	"errors"
	"path/filepath"
	"testing"

	simpledb "github.com/go-go-golems/simplecal/pkg/db"
)

func openTestDB(t *testing.T) *simpledb.DB {
	t.Helper()
	d, err := simpledb.Open(filepath.Join(t.TempDir(), "hosts_test.db"))
	if err != nil {
		t.Fatalf("Open: %v", err)
	}
	t.Cleanup(func() { _ = d.Close() })
	if err := d.Migrate(context.Background()); err != nil {
		t.Fatalf("Migrate: %v", err)
	}
	return d
}

func TestGetBySlug_Shawn(t *testing.T) {
	d := openTestDB(t)
	r := NewRepo(d.DB)

	h, err := r.GetBySlug(context.Background(), "shawn")
	if err != nil {
		t.Fatalf("GetBySlug(shawn): %v", err)
	}
	if h.Name != "Shawn Chen" {
		t.Errorf("Name = %q, want %q", h.Name, "Shawn Chen")
	}
	if h.Initial != "S" {
		t.Errorf("Initial = %q, want %q", h.Initial, "S")
	}
	if h.Email != "shawn@goodco.xyz" {
		t.Errorf("Email = %q, want %q", h.Email, "shawn@goodco.xyz")
	}
	if h.Timezone == "" {
		t.Errorf("Timezone is empty")
	}
}

func TestGetBySlug_Missing(t *testing.T) {
	d := openTestDB(t)
	r := NewRepo(d.DB)
	_, err := r.GetBySlug(context.Background(), "no-such-slug")
	if !errors.Is(err, ErrNotFound) {
		t.Fatalf("err = %v, want ErrNotFound", err)
	}
}

func TestListEventTypes(t *testing.T) {
	d := openTestDB(t)
	r := NewRepo(d.DB)
	ctx := context.Background()

	h, err := r.GetBySlug(ctx, "shawn")
	if err != nil {
		t.Fatalf("GetBySlug: %v", err)
	}
	types, err := r.ListEventTypes(ctx, h.ID)
	if err != nil {
		t.Fatalf("ListEventTypes: %v", err)
	}
	if len(types) != 4 {
		t.Fatalf("len = %d, want 4", len(types))
	}
	// Default first.
	if !types[0].IsDefault {
		t.Errorf("first event type not marked default: %+v", types[0])
	}
	if types[0].Slug != "30" || types[0].DurationMins != 30 {
		t.Errorf("default event type = %+v, want slug=30 duration=30", types[0])
	}
}
