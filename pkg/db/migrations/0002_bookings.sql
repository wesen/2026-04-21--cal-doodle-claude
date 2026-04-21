-- 0002_bookings.sql — holds + confirmed bookings.

CREATE TABLE holds (
    id              TEXT PRIMARY KEY NOT NULL,  -- ULID
    host_id         INTEGER NOT NULL REFERENCES hosts(id) ON DELETE CASCADE,
    event_type_id   INTEGER NOT NULL REFERENCES event_types(id) ON DELETE CASCADE,
    start_utc       DATETIME NOT NULL,
    end_utc         DATETIME NOT NULL,
    expires_at      DATETIME NOT NULL,   -- typically now+10m
    consumed_at     DATETIME,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_holds_host_time ON holds(host_id, start_utc);
CREATE INDEX idx_holds_expires ON holds(expires_at);

CREATE TABLE bookings (
    id              TEXT PRIMARY KEY NOT NULL,  -- ULID
    host_id         INTEGER NOT NULL REFERENCES hosts(id) ON DELETE CASCADE,
    event_type_id   INTEGER NOT NULL REFERENCES event_types(id) ON DELETE CASCADE,
    hold_id         TEXT REFERENCES holds(id),
    start_utc       DATETIME NOT NULL,
    end_utc         DATETIME NOT NULL,
    guest_name      TEXT NOT NULL,
    guest_email     TEXT NOT NULL,
    notes           TEXT NOT NULL DEFAULT '',
    cancelled_at    DATETIME,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_bookings_host_time ON bookings(host_id, start_utc);
CREATE INDEX idx_bookings_email ON bookings(guest_email);
