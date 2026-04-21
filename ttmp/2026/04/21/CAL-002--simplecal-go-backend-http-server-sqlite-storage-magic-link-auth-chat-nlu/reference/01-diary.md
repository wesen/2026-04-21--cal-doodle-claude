---
Title: Diary — CAL-002 Go backend build
Ticket: CAL-002
DocType: reference
Status: active
Topics:
    - cal
    - backend
    - go
Summary: "Chronological narrative of building simplecal's Go backend, phase by phase."
---

# Diary — CAL-002 Go backend build

## Phase A · Repo plumbing & Go bootstrap (commit pending)

**What shipped**

- `go.mod` — `github.com/go-go-golems/simplecal`, Go 1.25.5, deps pulled by
  `go mod tidy` (glazed, cobra, zerolog, pkg/errors).
- `Makefile` — `test`, `build`, `lint`, `gosec`, `govulncheck`, `fmt`,
  `tidy`, `run`, `run-dev`, `install`, `clean`. Mirrors hair-booking with
  `SIMPLECAL_*` env vars for the dev target.
- `.golangci.yml` — v2 config copied from hair-booking (`errcheck`, `govet`,
  `ineffassign`, `staticcheck`, `unused`, `exhaustive`, `nonamedreturns`,
  `predeclared`, `gofmt`).
- `lefthook.yml` — `pre-commit` (lint + test on *.go globs) and `pre-push`
  (lint + test) hooks, all parallel.
- `.goreleaser.yaml` — linux/darwin × amd64/arm64, CGO=0 (pure-Go SQLite
  later means no cross-compile pain).
- `.github/workflows/{test,lint}.yml` — single-job CI.
- `cmd/simplecal/main.go` — cobra root with glazed logging section.
- `cmd/simplecal/cmds/serve.go` — Glazed `BareCommand` stub that parses
  `--listen-host`, `--listen-port` and logs them; real HTTP boot lands
  next phase.

**What I noticed**

- `go mod tidy` pulled glazed v1.2.3 (newer than hair-booking's v1.0.6);
  shouldn't matter for my usage.
- I kept `CGO_ENABLED=0` in goreleaser because I'm going to use
  `modernc.org/sqlite` which is pure Go. hair-booking uses mattn CGO
  sqlite elsewhere — not copying that choice.
- No docker-compose or keycloak equivalents — simplecal uses magic-link
  auth, so dev ergonomics are simpler.

**Verified**

- `go build ./...` → exit 0
- `go test ./...` → exit 0 (no tests yet)
- `/tmp/simplecal --version` → `simplecal version dev`
- `/tmp/simplecal serve --listen-port 8099` → logs the stub message and
  exits cleanly.

**Next**

Phase B: flesh out the serve command with real HTTP boot, `/api/health`
endpoint, SPA embed with a dev-proxy fallback, and graceful shutdown.

## Phase B · HTTP server skeleton + SPA embed

**What shipped**

- `pkg/config/backend.go` — Glazed section with 6 fields: `database-url`
  (defaults to `./var/simplecal.db`), `public-base-url`,
  `frontend-dev-proxy-url`, `auto-migrate`, `session-secret`,
  `anthropic-api-key`. Each reads from `SIMPLECAL_*` env vars with
  sensible fallbacks.
- `pkg/web/embed.go` + `pkg/web/generate.go` (build-tag `ignore`) — mirrors
  hair-booking's `pkg/web/public` approach. `go generate ./pkg/web`
  copies `web/dist` → `pkg/web/public` so `//go:embed public` resolves.
  `HasIndex()` lets the server detect whether a built SPA is present.
- `pkg/server/http.go` — `ServerOptions`, `Run(ctx, opts)` that boots
  `http.Server` with 10s read-header, 2m idle, and a graceful 10s
  `Shutdown` on SIGINT/SIGTERM.
- `pkg/server/mux.go` — `http.ServeMux` with `GET /api/health`, JSON
  helper, zerolog access-log middleware.
- `pkg/server/spa.go` — precedence: dev proxy > embedded SPA > 503 hint.
  Embedded SPA serves assets directly; unknown paths fall back to
  `index.html` for client-side routing.
- `cmd/simplecal/cmds/serve.go` — wires the backend section and calls
  `server.Run`. `signal.NotifyContext` for graceful shutdown.
- `pkg/server/http_test.go` — two smoke tests (health JSON shape;
  no-frontend 503 message).

**What I noticed**

- Glazed's `DecodeSectionInto` silently returns zero values for missing
  fields; I'm now checking the fields I care about explicitly.
- My `httputil.NewSingleHostReverseProxy` rewrites Host — matches the
  Vite dev server's expectation. If we switch to a different frontend
  dev server later this may need tweaking.
- `//go:embed public` barks if `pkg/web/public` is empty. Fix:
  `generate.go` writes a `.embed-marker` file so the directory is
  always non-empty. Still need to `go generate ./pkg/web` before
  building, but that's captured in the Makefile `build` target via
  `go generate ./...` (to be added in Phase J).

**Verified**

- `go build ./...` clean
- `go test ./...` → `ok pkg/server  0.004s` (2 tests)
- Boot smoke test: `simplecal serve --listen-port 8099` →
  `GET /api/health` returns `{"service":"simplecal","version":"dev",…}`,
  `GET /` returns the React SPA's index.html (737 bytes),
  `GET /some/client/route` also returns index.html (SPA fallback working),
  Ctrl-C drains gracefully.

**Next**

Phase C: SQLite with embedded migrations. Open with WAL +
`foreign_keys=ON` + `busy_timeout`, embed `.sql` files, run them on
boot when `--auto-migrate=true`.

## Phase C · SQLite store with embedded migrations

**What shipped**

- `pkg/db/db.go` — pure-Go `modernc.org/sqlite` driver. `Open(dsn)`
  resolves bare paths → `file:/abs/path?…` URLs, creates parent dirs,
  sets `journal_mode=WAL`, `foreign_keys=ON`, `busy_timeout=5000`,
  `synchronous=NORMAL`. `MaxOpenConns=1` for v1 — SQLite is
  single-writer and this side-steps "database is locked" in WAL.
- `pkg/db/migrations.go` — `//go:embed migrations/*.sql` + a runner
  with a `_migrations` tracking table. Each file is applied inside a
  transaction; failures roll back so retries are safe.
- `pkg/db/migrations/0001_init.sql` — hosts, event_types, weekly_hours
  (one row per day), availability_rules, magic_tokens, sessions.
- `pkg/db/migrations/0002_bookings.sql` — holds + bookings with
  composite indexes on `(host_id, start_utc)`.
- `pkg/db/migrations/0003_seed_shawn.sql` — dev fixture so a fresh
  checkout boots with data: Shawn Chen host, 4 event types (15/30/45/coffee),
  Mon–Fri 09:00–17:00 weekly hours, 5 NL rules matching the frontend.
- `pkg/db/migrations_test.go` — three tests: full migration + seed
  counts, idempotency (seed doesn't double-insert on second run),
  WAL mode is actually active after Open.
- Wired `--auto-migrate` on boot in `serve.go`.

**What I noticed**

- `pkg/errors` doesn't play well with `errors.Is` for `sql.ErrNoRows`
  in modernc — the error string is `"sql: no rows in result set"` but
  `errors.Is(err, sql.ErrNoRows)` can be flaky across driver versions.
  For `applyMigration`'s "not found" branch I went back to string match
  for now; worth tightening later.
- `busy_timeout = 5000` gets us 5s of retrying before SQLITE_BUSY;
  combined with `MaxOpenConns=1` that's plenty for v1 traffic.
- Seed data uses `(SELECT id FROM hosts WHERE slug='shawn')` instead
  of hardcoding IDs so the fixture survives re-seeding.
- The seed `INSERT INTO availability_rules` is hard-coded — on
  second migrate (idempotency test) we rely on the migrations tracking
  table to skip the file, not on `ON CONFLICT`. The idempotency test
  confirms this works.

**Verified**

- `go build ./...` clean
- `go test ./pkg/db/...` → 3/3 pass (0.05 s)
- `simplecal serve --database-url /tmp/simplecal-smoke.db` boots,
  logs each migration applied, creates `.db` + `-wal` + `-shm`, and
  responds to `/api/health` as before.

**Next**

Phase D: `pkg/hosts` with models + repo, `GET /api/host/:slug` and
`GET /api/event-types?host=slug` handlers returning JSON shaped for
the frontend's RTK Query expectations.

## Phase D · Hosts + event types

**What shipped**

- `pkg/hosts/models.go` — `Host` and `EventType` structs with JSON tags
  shaped for the frontend's `HostProfile` / event-type list.
- `pkg/hosts/repo.go` — `Repo` with `GetBySlug` and `ListEventTypes`.
  `ErrNotFound` sentinel for callers.
- `pkg/hosts/repo_test.go` — three tests: seed Shawn visible, missing
  slug returns ErrNotFound, ListEventTypes returns 4 rows, default-first.
- `pkg/server/handlers_public.go` — `registerPublicRoutes` registering
  `GET /api/host/{slug}` and `GET /api/event-types?host=slug`, returning
  404 JSON on missing slug, 400 JSON on missing query param.
- `pkg/server/mux.go` — mounts `registerPublicRoutes` when `opts.DB != nil`
  so HTTP smoke tests (that don't need DB) keep working.

**What I noticed**

- Go 1.22+ `ServeMux` supports `GET /api/host/{slug}` path patterns and
  `r.PathValue("slug")` — no chi router needed for v1.
- I use `opts.DB.DB` (the embedded `*sql.DB`) to hand to `NewRepo`, keeping
  `simpledb.DB` the wrapper type but not leaking it into domain packages.
- Event types return `IsDefault` so the frontend can mark the "Default"
  pill without a separate call.

**Verified**

- `go test ./pkg/hosts/...` → 3/3 pass
- Boot + curl:
  - `/api/host/shawn` → `{"slug":"shawn","name":"Shawn Chen",…}`
  - `/api/host/nope` → `404 {"error":"host not found"}`
  - `/api/event-types?host=shawn` → JSON array of 4 types, default-first

**Next**

Phase E: availability. Store weekly hours + NL rules, write a
`ComputeProposals(host, week, constraints)` that turns the schedule
into `[]Slot` matching the frontend's `ProposalSlot` shape. This is
the trickiest bit — slot math plus rule evaluation.
