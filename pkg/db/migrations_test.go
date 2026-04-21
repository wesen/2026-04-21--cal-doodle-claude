package db

import (
	"context"
	"path/filepath"
	"testing"
)

func openTest(t *testing.T) *DB {
	t.Helper()
	dir := t.TempDir()
	d, err := Open(filepath.Join(dir, "test.db"))
	if err != nil {
		t.Fatalf("Open: %v", err)
	}
	t.Cleanup(func() { _ = d.Close() })
	return d
}

func TestMigrate(t *testing.T) {
	d := openTest(t)
	ctx := context.Background()

	if err := d.Migrate(ctx); err != nil {
		t.Fatalf("Migrate: %v", err)
	}

	// Seed data from 0003_seed_shawn.sql should be present.
	var count int
	if err := d.QueryRow(`SELECT count(*) FROM hosts WHERE slug = 'shawn'`).Scan(&count); err != nil {
		t.Fatalf("count hosts: %v", err)
	}
	if count != 1 {
		t.Errorf("hosts shawn count = %d, want 1", count)
	}

	if err := d.QueryRow(`SELECT count(*) FROM event_types`).Scan(&count); err != nil {
		t.Fatalf("count event_types: %v", err)
	}
	if count != 4 {
		t.Errorf("event_types count = %d, want 4", count)
	}

	if err := d.QueryRow(`SELECT count(*) FROM weekly_hours`).Scan(&count); err != nil {
		t.Fatalf("count weekly_hours: %v", err)
	}
	if count != 7 {
		t.Errorf("weekly_hours count = %d, want 7 (one row per day)", count)
	}

	if err := d.QueryRow(`SELECT count(*) FROM availability_rules`).Scan(&count); err != nil {
		t.Fatalf("count availability_rules: %v", err)
	}
	if count != 5 {
		t.Errorf("availability_rules count = %d, want 5", count)
	}
}

func TestMigrateIdempotent(t *testing.T) {
	d := openTest(t)
	ctx := context.Background()
	if err := d.Migrate(ctx); err != nil {
		t.Fatalf("first Migrate: %v", err)
	}
	if err := d.Migrate(ctx); err != nil {
		t.Fatalf("second Migrate: %v", err)
	}
	var hosts int
	if err := d.QueryRow(`SELECT count(*) FROM hosts`).Scan(&hosts); err != nil {
		t.Fatalf("count hosts: %v", err)
	}
	if hosts != 1 {
		t.Errorf("hosts after double-migrate = %d, want 1 (seed should not double-insert)", hosts)
	}
}

func TestWALActive(t *testing.T) {
	d := openTest(t)
	var mode string
	if err := d.QueryRow(`PRAGMA journal_mode`).Scan(&mode); err != nil {
		t.Fatalf("PRAGMA journal_mode: %v", err)
	}
	if mode != "wal" {
		t.Errorf("journal_mode = %q, want %q", mode, "wal")
	}
}
