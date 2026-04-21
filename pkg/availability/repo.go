package availability

import (
	"context"
	"database/sql"
	"fmt"
)

// Repo reads and writes weekly hours and availability rules.
type Repo struct {
	db *sql.DB
}

func NewRepo(db *sql.DB) *Repo { return &Repo{db: db} }

// GetWeeklyHours returns all 7 days for a host, Monday first.
func (r *Repo) GetWeeklyHours(ctx context.Context, hostID int64) ([]WeeklyHoursDay, error) {
	rows, err := r.db.QueryContext(ctx, `
		SELECT day_of_week, enabled, start_min, end_min
		FROM weekly_hours
		WHERE host_id = ?
		ORDER BY day_of_week ASC
	`, hostID)
	if err != nil {
		return nil, fmt.Errorf("query weekly_hours: %w", err)
	}
	defer rows.Close()

	out := make([]WeeklyHoursDay, 0, 7)
	for rows.Next() {
		var d WeeklyHoursDay
		var enabled int
		if err := rows.Scan(&d.DayOfWeek, &enabled, &d.StartMin, &d.EndMin); err != nil {
			return nil, err
		}
		d.Enabled = enabled != 0
		out = append(out, d)
	}
	return out, rows.Err()
}

// ListRules returns every availability rule for a host, newest first.
func (r *Repo) ListRules(ctx context.Context, hostID int64) ([]Rule, error) {
	rows, err := r.db.QueryContext(ctx, `
		SELECT id, text, tone, kind, payload, created_at
		FROM availability_rules
		WHERE host_id = ?
		ORDER BY created_at DESC, id DESC
	`, hostID)
	if err != nil {
		return nil, fmt.Errorf("query rules: %w", err)
	}
	defer rows.Close()

	var out []Rule
	for rows.Next() {
		var r Rule
		if err := rows.Scan(&r.ID, &r.Text, &r.Tone, &r.Kind, &r.Payload, &r.CreatedAt); err != nil {
			return nil, err
		}
		out = append(out, r)
	}
	return out, rows.Err()
}

// AddRule inserts a new rule and returns its ID.
func (r *Repo) AddRule(ctx context.Context, hostID int64, text, tone, kind, payload string) (int64, error) {
	res, err := r.db.ExecContext(ctx, `
		INSERT INTO availability_rules (host_id, text, tone, kind, payload)
		VALUES (?, ?, ?, ?, ?)
	`, hostID, text, tone, kind, payload)
	if err != nil {
		return 0, fmt.Errorf("insert rule: %w", err)
	}
	return res.LastInsertId()
}

// RemoveRule deletes a rule by id (scoped to a host for safety).
func (r *Repo) RemoveRule(ctx context.Context, hostID, ruleID int64) error {
	_, err := r.db.ExecContext(ctx, `
		DELETE FROM availability_rules WHERE id = ? AND host_id = ?
	`, ruleID, hostID)
	return err
}
