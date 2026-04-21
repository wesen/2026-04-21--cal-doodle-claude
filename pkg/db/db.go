// Package db owns the SQLite connection, migration runner, and per-request
// handles for simplecal. Uses modernc.org/sqlite (pure Go, no CGO).
package db

import (
	"database/sql"
	"fmt"
	"net/url"
	"os"
	"path/filepath"
	"strings"

	_ "modernc.org/sqlite"
)

// DB wraps *sql.DB with helpers for simplecal's expected PRAGMAs.
type DB struct {
	*sql.DB
	DSN string
}

// Open parses dsn as either a raw file path or a sqlite URL and returns
// a connection with WAL, foreign keys, and a 5-second busy timeout.
//
// The parent directory of file-based DSNs is created on demand.
func Open(dsn string) (*DB, error) {
	sqlDSN, err := resolveDSN(dsn)
	if err != nil {
		return nil, err
	}

	handle, err := sql.Open("sqlite", sqlDSN)
	if err != nil {
		return nil, fmt.Errorf("open sqlite: %w", err)
	}

	// SQLite likes a single writer; one open connection avoids
	// "database is locked" surprises in WAL mode for v1.
	handle.SetMaxOpenConns(1)
	handle.SetMaxIdleConns(1)

	if err := handle.Ping(); err != nil {
		_ = handle.Close()
		return nil, fmt.Errorf("ping sqlite: %w", err)
	}

	for _, pragma := range []string{
		"PRAGMA journal_mode = WAL",
		"PRAGMA foreign_keys = ON",
		"PRAGMA busy_timeout = 5000",
		"PRAGMA synchronous = NORMAL",
	} {
		if _, err := handle.Exec(pragma); err != nil {
			_ = handle.Close()
			return nil, fmt.Errorf("%s: %w", pragma, err)
		}
	}

	return &DB{DB: handle, DSN: sqlDSN}, nil
}

// resolveDSN converts a path-style DSN into a file: URL with sane defaults,
// creating parent dirs as needed.
func resolveDSN(dsn string) (string, error) {
	if dsn == "" {
		return "", fmt.Errorf("empty database DSN")
	}
	// Allow callers to pass modernc-friendly :memory: directly.
	if strings.HasPrefix(dsn, ":memory:") || strings.HasPrefix(dsn, "file::memory:") {
		return dsn, nil
	}
	// Treat as file path; create parent dir if it doesn't exist.
	abs, err := filepath.Abs(dsn)
	if err != nil {
		return "", err
	}
	if err := os.MkdirAll(filepath.Dir(abs), 0o755); err != nil {
		return "", err
	}
	return "file:" + abs + "?" + url.Values{
		"_pragma": []string{"journal_mode(WAL)"},
	}.Encode(), nil
}
