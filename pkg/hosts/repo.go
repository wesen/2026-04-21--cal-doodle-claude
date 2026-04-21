package hosts

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
)

// ErrNotFound is returned when a host lookup finds no rows.
var ErrNotFound = errors.New("host not found")

// Repo reads host and event-type records. Callers pass a concrete
// *sql.DB (or a testing stand-in).
type Repo struct {
	db *sql.DB
}

// NewRepo returns a host repository backed by the given database.
func NewRepo(db *sql.DB) *Repo { return &Repo{db: db} }

// GetBySlug returns the host with the given slug.
func (r *Repo) GetBySlug(ctx context.Context, slug string) (*Host, error) {
	row := r.db.QueryRowContext(ctx, `
		SELECT id, slug, name, email, initial, timezone, blurb, created_at
		FROM hosts WHERE slug = ?
	`, slug)
	var h Host
	if err := row.Scan(&h.ID, &h.Slug, &h.Name, &h.Email, &h.Initial, &h.Timezone, &h.Blurb, &h.CreatedAt); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("scan host: %w", err)
	}
	return &h, nil
}

// ListEventTypes returns every event type for the given host, default first.
func (r *Repo) ListEventTypes(ctx context.Context, hostID int64) ([]EventType, error) {
	rows, err := r.db.QueryContext(ctx, `
		SELECT id, host_id, slug, name, description, duration_mins, tone, location, is_default
		FROM event_types
		WHERE host_id = ?
		ORDER BY is_default DESC, duration_mins ASC
	`, hostID)
	if err != nil {
		return nil, fmt.Errorf("query event_types: %w", err)
	}
	defer rows.Close()

	var out []EventType
	for rows.Next() {
		var e EventType
		var isDefault int
		if err := rows.Scan(&e.ID, &e.HostID, &e.Slug, &e.Name, &e.Description,
			&e.DurationMins, &e.Tone, &e.Location, &isDefault); err != nil {
			return nil, fmt.Errorf("scan event_type: %w", err)
		}
		e.IsDefault = isDefault != 0
		out = append(out, e)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return out, nil
}
