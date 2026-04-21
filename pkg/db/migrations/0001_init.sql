-- 0001_init.sql — core tables for hosts, availability, auth.

CREATE TABLE hosts (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    slug        TEXT NOT NULL UNIQUE,
    name        TEXT NOT NULL,
    email       TEXT NOT NULL UNIQUE,
    initial     TEXT NOT NULL DEFAULT '',
    timezone    TEXT NOT NULL DEFAULT 'UTC',
    blurb       TEXT NOT NULL DEFAULT '',
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE event_types (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    host_id        INTEGER NOT NULL REFERENCES hosts(id) ON DELETE CASCADE,
    slug           TEXT NOT NULL,      -- "15", "30", "coffee"
    name           TEXT NOT NULL,
    description    TEXT NOT NULL DEFAULT '',
    duration_mins  INTEGER NOT NULL,
    tone           TEXT NOT NULL DEFAULT 'ink',  -- display hint for the frontend
    location       TEXT NOT NULL DEFAULT 'zoom',
    is_default     INTEGER NOT NULL DEFAULT 0,
    created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (host_id, slug)
);

CREATE TABLE weekly_hours (
    host_id      INTEGER NOT NULL REFERENCES hosts(id) ON DELETE CASCADE,
    day_of_week  INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Mon
    enabled      INTEGER NOT NULL DEFAULT 1,
    start_min    INTEGER NOT NULL DEFAULT 540,  -- minutes since midnight, default 09:00
    end_min      INTEGER NOT NULL DEFAULT 1020, -- default 17:00
    PRIMARY KEY (host_id, day_of_week)
);

CREATE TABLE availability_rules (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    host_id     INTEGER NOT NULL REFERENCES hosts(id) ON DELETE CASCADE,
    text        TEXT NOT NULL,      -- plain english, as the user typed it
    tone        TEXT NOT NULL DEFAULT 'slate', -- display tone for the chip
    kind        TEXT NOT NULL DEFAULT 'soft',  -- soft|hard
    payload     TEXT NOT NULL DEFAULT '{}',    -- parsed constraint, JSON
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE magic_tokens (
    token_hash  TEXT PRIMARY KEY NOT NULL,
    email       TEXT NOT NULL,
    expires_at  DATETIME NOT NULL,
    consumed_at DATETIME,
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_magic_tokens_email ON magic_tokens(email);

CREATE TABLE sessions (
    id          TEXT PRIMARY KEY NOT NULL,  -- opaque random token
    host_id     INTEGER NOT NULL REFERENCES hosts(id) ON DELETE CASCADE,
    expires_at  DATETIME NOT NULL,
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_sessions_host ON sessions(host_id);
