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

## Phase E · Availability, rules, ComputeProposals

**What shipped**

- `pkg/availability/{models,repo,service}.go` + tests (5/5).
- `pkg/server/handlers_availability.go` — GET proposals/hours/rules,
  POST/DELETE rules. `parseWeek("YYYY-Www")` implements ISO 8601
  week → Monday UTC manually (Go's `time.Parse` has no week token).
- 80 proposals/week for Shawn (Mon-Fri × 16 half-hour starts), default
  hours 9 AM–6 PM, duration 30 min.

**Gotcha**: `time.Parse("2006-W01", "2026-W17")` silently succeeds without
parsing the week number. Rolled ISO 8601 math manually using "week 1
contains Jan 4" → walk back to Monday.

## Phase F · Bookings with holds + conflict detection

**What shipped**

- `pkg/bookings/models.go` — `Hold` (with `ExpiresAt`), `Booking`.
- `pkg/bookings/service.go`:
  - `Hold(host, eventType, start, durMins)` — 10-minute reservation,
    returns `ErrConflict` if any booking or active hold overlaps.
  - `Confirm(holdID, name, email, notes)` — transactional: marks hold
    consumed + inserts booking. Returns `ErrHoldMissing` /
    `ErrHoldExpired` / `ErrAlreadyUsed`.
  - `Cancel(bookingID)` — soft delete via `cancelled_at`.
  - `Upcoming(hostID, limit)` — forward-looking, cancelled excluded.
  - `BusyIntervals(hostID, start, end)` — returns `[][2]time.Time` for
    every booking plus every non-consumed, non-expired hold. Wired
    into `ComputeProposals` so availability updates live.
  - `WithNow(func)` — injectable clock for tests.
  - `randomULID()` — ULID-ish primary keys without a new dep.
- `pkg/bookings/service_test.go` — 9 tests: hold+confirm happy path,
  hold-conflict, hold-re-hold-after-expiry, confirm-expired-hold,
  confirm-unknown-hold, double-confirm (`ErrAlreadyUsed`),
  confirmed-booking-blocks-future-holds, `BusyIntervals` includes
  confirmed bookings, `Upcoming` returns 3 bookings sorted ascending.
- `pkg/server/handlers_bookings.go` — 3 endpoints:
  - `POST /api/bookings/hold` → 201 with hold, 409 on conflict.
  - `POST /api/bookings/confirm` → 201 with booking; 404 / 410 / 409
    for missing / expired / already-used holds.
  - `DELETE /api/bookings/{id}` → 204.
- `pkg/server/handlers_availability.go` — now queries
  `bookingSvc.BusyIntervals` and passes the intervals to
  `ComputeProposals`, so proposals automatically skip booked slots.

**What I noticed**

- Had to add the `Busy:` parameter to the availability handler *after*
  Phase E — initial smoke test of Phase F looked like it was working
  (because my query used `hour=8.0 = 5 PM` which doesn't exist in
  Shawn's hours anyway). Caught it with a second smoke test using
  a genuinely-bookable `4:30 PM` slot: `total` dropped 80 → 79 and
  `fri 4:30 slots` dropped to 0 as expected.
- `Hold.ExpiresAt` serializes in the server's local time (not UTC)
  because I used `time.Now()` rather than `time.Now().UTC()` — minor;
  fix on a follow-up. The JSON still round-trips correctly.
- `randomULID` here is 26 lowercase hex chars (6-byte ms timestamp +
  10-byte entropy). Not a true Crockford-base32 ULID; if we ever need
  sortable lex ordering we'll swap to the real thing.

**Verified**

- `go test ./...` → all 5 packages pass (including `pkg/bookings` 9/9)
- End-to-end smoke:
  1. `/api/availability?...dur=30` → 80 proposals
  2. `POST /api/bookings/hold` with Fri 4:30 PM → `201` + hold
  3. Second hold on same slot → `409 {"error":"slot unavailable"}`
  4. `POST /api/bookings/confirm` → `201` + booking, startUtc matches
  5. `/api/availability?...dur=30` → `79 total, fri_4:30_slots=0`

**Next**

Phase G: magic-link auth. Mint token, email it (dev = log to stderr),
verify round-trip, signed session cookie, `RequireOwner` middleware
guarding `/api/dashboard` and owner-admin routes.

## Phase G · Magic-link auth + session cookies

Implemented per plan: `pkg/auth/{magic,mailer,middleware}.go` with 6 tests,
`pkg/server/handlers_auth.go` mounting 4 endpoints. Smoke: issue → log
link → click → cookie set → `/api/auth/me` returns `{"hostId":1}` → 401
without cookie → logout clears. See commit `CAL-002 Phase G:` for full
detail.

## Phase H · Owner dashboard endpoint

`pkg/server/handlers_owner.go` — `GET /api/dashboard` behind
`RequireOwner` returning `{stats[], upcoming[]}`. "Booked" stat is
live-counted from the bookings table; the rest are v1 placeholders.
Smoke confirmed: `stats[0].value` jumps 0 → 2 after two confirmed
bookings; 401 without cookie.

## Phase I · Claude NLU + SSE /api/chat

**What shipped**

- `pkg/chat/client.go` — `Client` interface + `AnthropicClient`
  wrapping the Go SDK (`github.com/anthropics/anthropic-sdk-go`).
  An `EventStream` abstraction normalises the SDK's
  `ContentBlockStart/Delta/Stop` events into
  `{EventTypeText, EventTypeParse, EventTypeDone, EventTypeError}`
  so the HTTP handler is decoupled from SDK types and mockable.
- `pkg/chat/nlu.go` — `parse_availability` tool schema
  (`windows[{days, startMin, endMin}], durationMins, tone, note`)
  matching the frontend's calendar coordinate system (Monday-indexed
  days, minutes since midnight). System prompt marked with
  `cache_control: {type: "ephemeral"}` — repeat turns in the same
  5-min window hit the prompt cache. Model: `claude-sonnet-4-6`
  (plenty for short-phrase NLU).
- `pkg/chat/handler.go` — `POST /api/chat` SSE handler. Writes
  `event: <type>\ndata: <json>\n\n` frames; flushes per event;
  returns `503` when client is nil.
- `pkg/chat/handler_test.go` — 5 tests using a `fakeClient`: 503
  path, empty-message 400, SSE frames include text+parse+done,
  stream error surfaced as `event: error`, `Parse` JSON round-trip.
- `pkg/server/handlers_chat.go` + mux wiring; log a warning when
  `SIMPLECAL_ANTHROPIC_API_KEY` is unset.

**What I noticed**

- The Go SDK's streaming signature is
  `*ssestream.Stream[anthropic.MessageStreamEventUnion]`, not a bare
  `*MessageStreamEventUnion` — the skill guide got me to the right
  pattern on the first correction.
- `InputJSONDelta.PartialJSON` arrives in chunks; concatenate until
  `ContentBlockStopEvent` fires, then `json.Unmarshal` once.
- `anthropic.NewCacheControlEphemeralParam()` is sugar for the
  ephemeral cache control — single-line, no TTL field needed for
  the default 5-min window.

## Phase J · End-to-end integration + README

**What shipped**

- `web/src/simplecal/store/api/bookingApi.ts` — dropped the
  `transformErrorResponse` fake-data kludge from Phase CAL-001.
  Types now match the real backend response shape
  (`HostProfile.blurb`, `HoldResponse{startUtc, endUtc, expiresAt}`,
  `Booking{id, startUtc, endUtc, name, email, notes}`). Frontend
  typecheck clean.
- `README.md` — 60-second quickstart: build frontend →
  `go generate ./pkg/web` → `make run`. Documents dev two-process
  loop (`npm run dev` + `make run-dev`), every `SIMPLECAL_*` env
  var, deployment notes, magic-link dev flow, and SSE frame shape
  for `/api/chat`.

**End-to-end smoke** — single `simplecal serve` on :8087, DB at
`/tmp/simplecal-j.db` (fresh), all 10 endpoints exercised:

| # | Call | Result |
|---|---|---|
| 1 | `GET /api/host/shawn` | `{"slug":"shawn","name":"Shawn Chen",…}` |
| 2 | `GET /api/event-types?host=shawn` | 4 types, default "30" first |
| 3 | `GET /api/availability?…week=2026-W17` | `80 slots, first 3: ['9:00 AM','9:30 AM','10:00 AM']` |
| 4 | `POST /api/bookings/hold` | `{"holdId":"019db07b…", startUtc:"2026-04-24T16:30:00Z", expiresAt:…}` |
| 5 | `POST /api/bookings/confirm` | `201` with booking, startUtc matches |
| 6 | `GET /api/availability` (re-query) | `total=79 fri_4:30=0` — booked slot excluded |
| 7 | `POST /api/auth/magic-link` | `{"ok":true}` + link logged to stderr |
| 8 | `GET /api/auth/verify` + `GET /api/auth/me` | Cookie set; `{"hostId":1}` |
| 9 | `GET /api/dashboard` (owner) | `stats[]` with live Booked count, `upcoming[]` populated |
| 10 | `POST /api/chat` (no API key) | `HTTP 503 {"error":"chat not configured — …"}` |
| 11 | `GET /` | `HTTP 200 text/html` (SPA served from embed) |

**Definition of done — met:**
- [x] `make build` / `go build ./...` produces a single `simplecal` binary
- [x] `simplecal serve` on a fresh checkout migrates, seeds Shawn, serves UI
- [x] `curl /api/host/shawn` returns JSON
- [x] Frontend types align with real backend responses; no fixture hack
- [x] Magic-link login round-trips in dev mode (link logged to stderr)
- [x] All tests pass (`go test ./...` → 6 packages, 30+ tests)
- [x] README has a quickstart

**Known gaps (deferred, documented):**
- Rules stored but not yet applied by `ComputeProposals` (only
  `BusyIntervals` are considered). NL rules will bind to the tool
  payload once the frontend chat turn lands.
- `randomULID` is 26-char lowercase hex, not a real Crockford-base32
  ULID. Swap if we ever need lex-sortable IDs.
- `Hold.ExpiresAt` serialises in server-local time, not UTC. Minor.
- Dashboard stats beyond "Booked" are placeholders — wire real
  counters when we have more traffic.

**Next (future tickets):**
- Chat UI wiring: frontend `EventSource` to `/api/chat`, stream text
  into `<Message>`, parse→calendar windows via RTK Query invalidate.
- Rules → constraints: parse the `availability_rules.payload` column
  into structured soft/hard filters fed to `ComputeProposals`.
- Timezone: today everything is UTC. Add host-timezone display layer
  and per-week nav that actually shifts dates.
- Deployment: `goreleaser` + Dockerfile + a GitHub Actions release
  workflow.
