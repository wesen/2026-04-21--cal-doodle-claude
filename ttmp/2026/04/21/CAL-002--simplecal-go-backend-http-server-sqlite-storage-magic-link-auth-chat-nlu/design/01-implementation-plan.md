---
Title: 'SimpleCal Go Backend — Implementation Plan'
Ticket: CAL-002
DocType: plan
Topics:
    - cal
    - backend
    - go
    - sqlite
    - auth
    - claude-api
Owners: []
Status: active
Summary: "Plan for the Go backend that serves simplecal's API, embeds the web SPA, handles magic-link auth, and uses Claude to parse plain-English availability into proposal windows."
---

# SimpleCal Go Backend — Implementation Plan

## 1 · What we're building

A single Go binary that:

- Serves the embedded React SPA from `/` (go:embed `web/dist`)
- Answers the RTK Query endpoints the frontend already calls:
  - `GET  /api/host/:slug` — host profile
  - `GET  /api/availability?host=slug&week=YYYY-Www&q=…` — proposal slots
  - `POST /api/bookings/hold` — 10-minute hold
  - `POST /api/bookings/confirm` — finalise
  - `GET  /api/dashboard` — owner stats + upcoming
  - `GET  /api/availability/hours` / `rules`, plus POST/DELETE for rules
  - `POST /api/auth/magic-link`, `POST /api/auth/verify`, `GET /api/auth/me`
- Streams Claude assistant replies on `POST /api/chat` — parses plain-English
  availability ("fridays after 5, sats before dinner") into structured
  proposal windows that the client can render as `<Token tone="slate">`
  chips and calendar slots
- Stores everything in **SQLite** (modernc.org/sqlite — pure Go, no CGO)

## 2 · Shape & conventions

Mirror hair-booking precisely. Different choices noted:

| hair-booking            | simplecal                     | why                              |
| ----------------------- | ----------------------------- | -------------------------------- |
| PostgreSQL + pgx        | SQLite (modernc/pure-Go)      | single-binary ship, zero setup   |
| OIDC (Keycloak)         | Magic-link email              | matches frontend's login flow    |
| Glazed CLI + sections   | Same (Glazed)                 | consistency with go-go-golems    |
| Cobra root + serve      | Same                          | cobra + serve subcommand         |
| chi + custom router     | net/http + ServeMux (1.22+)   | simpler; no extra dep            |
| zerolog                 | Same                          |                                  |
| `pkg/server/http.go`    | Same                          |                                  |
| `pkg/db/migrations/*`   | Same                          | embed SQL with go:embed          |
| `pkg/storage` (S3/local)| Not needed in v1              | no file uploads yet              |

```
/
├── cmd/simplecal/
│   ├── main.go                       # cobra root, version, logging setup
│   └── cmds/
│       └── serve.go                  # glazed serve command (HTTP boot)
├── pkg/
│   ├── config/
│   │   └── backend.go                # DB URL, public base URL, auto-migrate, …
│   ├── db/
│   │   ├── db.go                     # Open(url) → *sql.DB, migrations
│   │   ├── migrations.go             # go:embed migrations/*.sql + runner
│   │   └── migrations/
│   │       ├── 0001_init.sql         # hosts, event_types, weekly_hours, rules
│   │       ├── 0002_bookings.sql     # holds, bookings, sessions
│   │       └── 0003_seed_shawn.sql   # fixture: shawn@goodco.xyz
│   ├── hosts/
│   │   ├── models.go                 # Host, EventType
│   │   ├── repo.go                   # GetBySlug, ListEventTypes, …
│   │   └── repo_test.go
│   ├── availability/
│   │   ├── models.go                 # WeeklyHours, Rule (NL + structured)
│   │   ├── repo.go
│   │   ├── service.go                # ComputeProposals(host, week, constraints)
│   │   └── service_test.go
│   ├── bookings/
│   │   ├── models.go                 # Hold, Booking
│   │   ├── repo.go
│   │   ├── service.go                # Hold → Confirm; conflict detection
│   │   └── service_test.go
│   ├── auth/
│   │   ├── magic.go                  # mint token, verify, session cookies
│   │   ├── middleware.go
│   │   ├── mailer.go                 # dev=log, prod=SMTP
│   │   └── magic_test.go
│   ├── chat/
│   │   ├── client.go                 # Anthropic SDK wrapper + prompt caching
│   │   ├── nlu.go                    # tool use: parse_availability → windows
│   │   ├── handler.go                # SSE streaming POST /api/chat
│   │   └── nlu_test.go
│   ├── server/
│   │   ├── http.go                   # boot, mount routes, dev proxy
│   │   ├── handlers_public.go        # /api/host, /api/availability, /api/chat
│   │   ├── handlers_bookings.go      # /api/bookings/{hold,confirm}
│   │   ├── handlers_auth.go          # /api/auth/*
│   │   ├── handlers_owner.go         # /api/dashboard, /api/availability/rules, …
│   │   ├── embed.go                  # //go:embed web/dist and SPA fallback
│   │   └── http_test.go              # smoke tests
│   └── web/
│       └── embed.go                  # isolated go:embed so it builds without dist
├── Makefile
├── .golangci.yml
├── lefthook.yml
├── .goreleaser.yaml
├── .github/workflows/{test,lint}.yml
├── go.mod / go.sum
└── README.md
```

Module path: `github.com/go-go-golems/simplecal`. Single Go binary named
`simplecal`. Dev workflow: `simplecal serve --frontend-dev-proxy-url
http://127.0.0.1:5173` during Vite dev; production `simplecal serve` serves
the embedded SPA.

## 3 · Build order (one phase per commit)

### Phase A — Repo plumbing
**Commit: "CAL-002: Bootstrap Go module, Makefile, CI"**
- `go mod init github.com/go-go-golems/simplecal`, set Go 1.25.0
- `Makefile` with targets: `test`, `build`, `lint`, `run`, `fmt`, `tidy`
- `.golangci.yml` mirroring hair-booking
- `lefthook.yml` — go test + lint pre-push
- `.github/workflows/test.yml` + `lint.yml`
- `.goreleaser.yaml` (linux/darwin × amd64/arm64, single `simplecal` binary)
- `cmd/simplecal/main.go` — cobra root with `--version`, `serve` stub
- Verify `go build ./...` and `go test ./...` both succeed (empty)

### Phase B — HTTP server skeleton + SPA embed
**Commit: "CAL-002: HTTP server skeleton with SPA embed and dev proxy"**
- `pkg/web/embed.go` with `//go:embed all:dist` (with sentinel placeholder so
  it builds before we have a `dist/`)
- `pkg/config/backend.go` — Glazed section, env overrides. Fields:
  `database-url` (default `./var/simplecal.db`), `public-base-url`,
  `frontend-dev-proxy-url`, `auto-migrate`, `session-secret`, `anthropic-api-key`
- `pkg/server/http.go` — ServerOptions, boot sequence, graceful shutdown
- `pkg/server/embed.go` — SPA fallback handler (serves `index.html` for any
  non-API, non-asset path)
- `cmd/simplecal/cmds/serve.go` — Glazed serve command assembling config + boot
- `GET /api/health` returning JSON
- Test: `go run ./cmd/simplecal serve --listen-port 8099` returns healthy

### Phase C — SQLite + migrations
**Commit: "CAL-002: SQLite store with embedded migrations"**
- `pkg/db/db.go` — `Open(dsn)`, `*sql.DB` with reasonable pragmas
  (`journal_mode=WAL`, `foreign_keys=ON`, `busy_timeout=5000`)
- `pkg/db/migrations.go` — embed + runner
- `pkg/db/migrations/0001_init.sql` — hosts, event_types, weekly_hours,
  availability_rules, magic_tokens, sessions
- `pkg/db/migrations/0002_bookings.sql` — holds, bookings
- `pkg/db/migrations/0003_seed_shawn.sql` — fixture host so dev starts warm
- Boot serve with `--auto-migrate=true` and confirm tables exist

### Phase D — Hosts + event types
**Commit: "CAL-002: Host profile and event types"**
- `pkg/hosts/models.go`, `repo.go`
- Wire `GET /api/host/:slug` in `handlers_public.go`
- Wire `GET /api/event-types?host=slug` (admin also uses)
- Repo tests against a tmp-file SQLite DB

### Phase E — Availability
**Commit: "CAL-002: Weekly hours, NL rules, proposal computation"**
- `pkg/availability/models.go` — WeeklyHours, Rule (kind, payload)
- `pkg/availability/repo.go` — get/set hours, CRUD rules
- `pkg/availability/service.go` — `ComputeProposals(hostID, week, window)`
  using weekly hours + rules → []Slot
- Handlers: `GET /api/availability`, `GET /api/availability/hours`,
  `GET/POST/DELETE /api/availability/rules`
- Unit test for ComputeProposals with shawn fixture

### Phase F — Bookings + holds
**Commit: "CAL-002: Bookings with 10-minute holds and conflict detection"**
- `pkg/bookings/models.go` — Hold (expiresAt), Booking
- `pkg/bookings/service.go` — Hold(slot) → HoldID, Confirm(holdID, details)
- Handlers: `POST /api/bookings/hold`, `POST /api/bookings/confirm`,
  `DELETE /api/bookings/:id`
- Conflict detection (exhaustive week scan for v1; index later)
- Service tests: happy path, hold-expired, conflict, double-confirm

### Phase G — Magic-link auth
**Commit: "CAL-002: Magic-link auth with session cookies"**
- `pkg/auth/magic.go` — mint 32-byte token, store hashed, expire in 15 min
- `pkg/auth/mailer.go` — interface; dev implementation logs the link
- `pkg/auth/session.go` — signed cookie (HS256), 30d sliding
- `pkg/auth/middleware.go` — `RequireOwner` wrapping handler
- Handlers: `POST /api/auth/magic-link`, `GET /api/auth/verify?token=…`,
  `GET /api/auth/me`, `POST /api/auth/logout`
- Tests: roundtrip magic-link → session cookie → /me

### Phase H — Owner dashboard endpoint
**Commit: "CAL-002: Owner dashboard stats and upcoming meetings"**
- `GET /api/dashboard` behind `RequireOwner`
- Compute: booked count, response time, show rate (all trivial for v1)
- Upcoming next 5 meetings

### Phase I — Chat / Claude NLU
**Commit: "CAL-002: Claude-powered availability NLU with SSE streaming"**
- `pkg/chat/client.go` — Anthropic SDK wrapper with prompt caching
- `pkg/chat/nlu.go` — tool `parse_availability` returning
  `{ windows: [{ days, startMin, endMin }], duration }`
- `POST /api/chat` — SSE stream: interleave `message` events (text tokens)
  with `parse` events (structured windows) so frontend can update
  `<Token>` + calendar slots mid-stream
- Env-gated (`--anthropic-api-key` must be set; route 503s otherwise)

### Phase J — Integration polish
**Commit: "CAL-002: End-to-end integration with simplecal frontend"**
- Drop the frontend's `transformErrorResponse` fixtures — real API now
- Add `simplecal serve --dev` flag bundling sensible local defaults
- README with a 60-second "getting started" section

## 4 · Dependencies

- `github.com/spf13/cobra`
- `github.com/go-go-golems/glazed`
- `github.com/rs/zerolog`
- `github.com/pkg/errors`
- `modernc.org/sqlite` — pure-Go SQLite driver (no CGO)
- `github.com/google/uuid`
- `github.com/anthropics/anthropic-sdk-go` — Claude API (Phase I)

## 5 · Testing strategy

- `*_test.go` co-located.
- Repos/services: backed by on-disk SQLite at `t.TempDir()`.
- Server: `httptest.Server` + real handlers. Avoid mocking the DB; run
  migrations on the tmp DB so we catch SQL drift. (Matches the memory-rule
  in this repo: integration tests hit a real database, not mocks.)
- Chat: mock the Anthropic client via interface.

## 6 · Definition of done

- `make build` produces a single `simplecal` binary
- `./simplecal serve` on a fresh checkout migrates, seeds shawn, serves UI
- `curl localhost:8080/api/host/shawn` returns JSON
- Frontend connects over `/api` proxy in dev; works end-to-end for
  Entry → Parsing → Proposals → Slot-picked → Details → Confirmed
- Magic-link login round-trips in dev mode (link logged to stderr)
- All tests pass, `make lint` is clean
- README has a quickstart

## 7 · Risks & decisions to revisit

- **SQLite vs Postgres**: Sticking with SQLite for the v1 ship. If we need
  multi-writer concurrency later (multiple hosts on same DB), swap to
  Postgres — the `database/sql` abstraction isolates the change.
- **Chat streaming protocol**: SSE chosen over WebSocket because the flow
  is unidirectional (server → client message+tokens). If we later add
  voice input or multi-turn editing mid-stream, reconsider.
- **Pure-Go SQLite (modernc)**: slower than CGO `mattn/go-sqlite3` but no
  cross-compile pain. Benchmark if it matters; probably doesn't for v1.
- **Prompt caching**: ephemeral 5-min cache is fine for single-user-per-host
  traffic. If we get bursty, consider 1h TTL.
- **No timezone handling in DB v1**: all times stored UTC, host timezone
  is a display concern. Revisit if we need per-slot timezones.
