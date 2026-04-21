---
Title: Handover — simplecal after CAL-001 + CAL-002
Ticket: CAL-003
DocType: reference
Topics:
    - cal
    - handover
Summary: "Session-agnostic brief for the next Claude (or human) picking up simplecal. Covers where the code is, what runs, what's wired and what isn't, and exactly where to start."
WhatFor: "bootstrap a fresh session without re-reading the entire transcript"
WhenToUse: "new session, PR review, or week-later return"
---

# Handover — simplecal after CAL-001 + CAL-002

## What this is

A minimal Cal.com / Doodle clone. Guests book meetings with a host; a
chat sidebar parses plain-English availability ("fridays after 5") into
calendar proposals using Claude's tool use. React + Vite frontend,
single-binary Go backend with embedded SPA and SQLite.

Repo root: `/home/manuel/code/wesen/2026-04-21--cal-doodle/`.

## Status in one paragraph

**CAL-001 closed** — frontend scaffold complete, all 22 screens render,
29 Storybook stories, 11 passing vitest tests. Themeable CSS with
`data-part` / `data-tone` discipline; RTK Query slices wired but not
yet called by pages. **CAL-002 closed** — Go backend complete: 10
HTTP endpoints, 30+ tests passing, SQLite + magic-link auth +
Claude-powered SSE chat all functional. End-to-end smoke verified a
full booking round-trips. **CAL-003 open** — this ticket — wiring
React pages to the live backend via their existing RTK Query hooks,
plus `useChatStream` for the SSE path. See
`design/01-implementation-plan.md` for the phase breakdown.

## Commits that got us here

```
02c88f2  CAL-002 Phase J  End-to-end integration, README quickstart
34d8a6f  CAL-002 Phase I  Claude-powered NLU with SSE /api/chat
f65d6e8  CAL-002 Phase H  Owner dashboard endpoint
a05691f  CAL-002 Phase G  Magic-link auth with signed session cookies
ab63755  CAL-002 Phase F  Bookings with 10-min holds + conflict detection
18943a1  CAL-002 Phase E  Availability, rules, ComputeProposals
675b788  CAL-002 Phase D  Hosts and event types
2b89074  CAL-002 Phase C  SQLite store with embedded migrations
c2fa06f  CAL-002 Phase B  HTTP server skeleton, SPA embed, /api/health
e302a62  CAL-002 Phase A  Bootstrap Go module, Makefile, CI, cobra serve stub
9ced8d2  CAL-001           Scaffold simplecal React frontend from Claude Design bundle
cff834d                    Initial commit
```

There is also one uncommitted edit (if the previous session didn't
commit before ending): `web/src/simplecal/pages/booking/ProposalsPage.tsx`
was wired to `useGetProposalsQuery` as a demonstration. Check `git
status` before starting.

## Starting the dev stack

```bash
# Terminal A — or tmux session named "simplecal" may already exist
tmux ls | grep simplecal    # check

# If no session:
cd /home/manuel/code/wesen/2026-04-21--cal-doodle
mkdir -p var
tmux new-session -d -s simplecal -c "$(pwd)"
tmux send-keys -t simplecal \
  "SIMPLECAL_DATABASE_URL=./var/simplecal.db \
   SIMPLECAL_SESSION_SECRET=dev-secret \
   SIMPLECAL_PUBLIC_BASE_URL=http://127.0.0.1:5173 \
   SIMPLECAL_FRONTEND_DEV_PROXY_URL=http://127.0.0.1:5173 \
   go run ./cmd/simplecal serve --listen-host 127.0.0.1 --listen-port 8080" C-m
tmux split-window -v -t simplecal -c "$(pwd)/web"
tmux send-keys -t simplecal:0.1 "npm run dev" C-m
tmux attach -t simplecal
```

After ~3 seconds: Vite on `:5173`, Go on `:8080`, proxy open both
ways. Browser at **http://127.0.0.1:5173**.

**Environment variables to know:**

| Var | Default | Notes |
|---|---|---|
| `SIMPLECAL_DATABASE_URL` | `./var/simplecal.db` | SQLite path; created on first run |
| `SIMPLECAL_SESSION_SECRET` | *(dev fallback)* | HMAC cookie secret — set for prod |
| `SIMPLECAL_PUBLIC_BASE_URL` | `http://127.0.0.1:8080` | Used in magic-link URLs |
| `SIMPLECAL_FRONTEND_DEV_PROXY_URL` | *(empty)* | When set, Go proxies non-API to Vite |
| `SIMPLECAL_ANTHROPIC_API_KEY` | *(unset)* | If unset, `/api/chat` → 503 |

`ANTHROPIC_API_KEY` is read as a fallback for the last one.

## Architecture

```
                          browser
                             │
                             ▼
               Vite dev (:5173)  ←── HMR on web/src edits
                /    │    \
             /       │      \─── /api/* → Go
          /static   /                      │
          /index.html                      ▼
                                    simplecal (:8080)
                                   ┌─────────────────┐
                                   │  net/http mux   │
                                   │  pkg/server/*   │
                                   ├─────────────────┤
                                   │ SQLite (WAL)    │
                                   │ modernc sqlite  │
                                   └─────────────────┘
                                           │
                                           ▼
                                    Anthropic API
                                    (SSE /api/chat
                                     via pkg/chat)
```

**In production** (`make build && ./simplecal serve`): no Vite. The Go
binary serves `web/dist/` from the `//go:embed pkg/web/public/` tree,
which is populated by `go generate ./pkg/web`.

## File tree — what lives where

```
cmd/simplecal/
  main.go                        cobra root + logging section
  cmds/serve.go                  Glazed serve command (boot sequence)

pkg/
  config/backend.go              Glazed backend settings (SIMPLECAL_*)
  db/
    db.go                        modernc sqlite Open + WAL pragmas
    migrations.go                //go:embed + transactional runner
    migrations/0001_init.sql     hosts, event_types, weekly_hours, rules
    migrations/0002_bookings.sql holds + bookings
    migrations/0003_seed_shawn.sql   fixture host
  hosts/{models,repo,repo_test}.go
  availability/{models,repo,service,service_test}.go
  bookings/{models,service,service_test}.go
  auth/{magic,mailer,middleware,magic_test}.go
  chat/
    client.go                    Client interface + AnthropicClient
    nlu.go                       parse_availability tool + system prompt
    handler.go                   POST /api/chat SSE handler
    handler_test.go              fake-client tests
  server/
    http.go                      Run(ctx, opts) w/ graceful shutdown
    mux.go                       Routes: health + public + availability + bookings + auth + owner + chat + SPA
    spa.go                       dev proxy > embedded > 503
    handlers_public.go           host + event-types
    handlers_availability.go     availability + rules
    handlers_bookings.go         hold + confirm + cancel
    handlers_auth.go             magic-link + verify + me + logout
    handlers_owner.go            dashboard
    handlers_chat.go             wires chat.Handler
  web/
    embed.go                     //go:embed public
    generate.go                  copies web/dist → public (go:build ignore)
    public/                      generated build output (committed)

web/src/simplecal/
  styles/{theme-default,simplecal}.css   tokens + structural CSS
  parts.ts                                data-part registry
  types.ts                                Tone / ProposalSlot / CalendarDay / ChatMessage
  components/*.tsx (+ .stories.tsx)       20 primitives + Calendar + mobile/*
  pages/
    booking/   Entry / Parsing / Proposals / SlotPicked / Details / Conflict / Refine / Confirmed / Empty
    auth/      Signup / Login / Onboarding
    admin/     Dashboard / EventTypes / Availability / Integrations / Settings
    mobile/    MobileBooking / MobileChat / MobileConfirmed / MobileDashboard / MobileLogin
  apps/
    BookingApp.tsx  — stage switcher for 9 booking screens
    AdminApp.tsx    — section switcher for 5 admin screens
    AuthApp.tsx     — 3 auth screens
    MobileApp.tsx   — 5 mobile screens in a phone frame
  data/fixtures.ts                       DEFAULT_PROPOSALS, HOST_FIXTURE
  store/
    api/
      base.ts                  createApi + fetchBaseQuery("/api")
      bookingApi.ts            useGetHostQuery, useGetProposalsQuery, useHoldSlotMutation, useConfirmBookingMutation
      availabilityApi.ts       useGetWeeklyHoursQuery, useGetRulesQuery, useAddRuleMutation, useRemoveRuleMutation
      dashboardApi.ts          useGetDashboardQuery
      authApi.ts               useRequestMagicLinkMutation, useVerifyMagicLinkMutation, useMeQuery, useLogoutMutation
      index.ts
    bookingSlice.ts            MINIMAL TODAY — expand in Phase A1
    authSlice.ts
    uiSlice.ts                 theme toggle
    index.ts                   createAppStore + useAppSelector/useAppDispatch
  DesignSystem.stories.tsx     Storybook tokens + primitives showcase
  main.tsx                     runtime router (booking | admin | auth | mobile) wrapping Provider
```

## Backend API contract (what hooks call what)

All paths are under `/api` (Vite proxies automatically in dev):

| Hook | Method | Path | Notes |
|---|---|---|---|
| `useGetHostQuery(slug)` | GET | `/api/host/{slug}` | Returns `HostProfile` |
| *(not yet)* | GET | `/api/event-types?host=slug` | Add `useGetEventTypesQuery` hook |
| `useGetProposalsQuery({hostSlug, week, dur})` | GET | `/api/availability?host=slug&week=YYYY-Www&dur=30` | Returns `ProposalSlot[]` |
| `useGetWeeklyHoursQuery()` | GET | `/api/availability/hours?host=slug` | Returns `WeeklyHoursDay[]` |
| `useGetRulesQuery()` | GET | `/api/availability/rules?host=slug` | Returns `Rule[]` |
| `useAddRuleMutation({text})` | POST | `/api/availability/rules?host=slug` | Returns `{id, text, tone, kind}` |
| `useRemoveRuleMutation(id)` | DELETE | `/api/availability/rules/{id}?host=slug` | 204 |
| `useHoldSlotMutation({hostSlug, startIso, durationMins, eventTypeSlug?})` | POST | `/api/bookings/hold` | 201 with `{holdId, startUtc, endUtc, expiresAt}`; 409 on conflict |
| `useConfirmBookingMutation({holdId, name, email, notes?})` | POST | `/api/bookings/confirm` | 201 with `Booking`; 404/410/409 on various hold problems |
| `useRequestMagicLinkMutation({email})` | POST | `/api/auth/magic-link` | Always 200 (don't leak) |
| *(implicit, via GET)* | GET | `/api/auth/verify?token=` | 303 → `/admin` + session cookie |
| `useMeQuery()` | GET | `/api/auth/me` | 200 `{hostId}` or 401 |
| `useLogoutMutation()` | POST | `/api/auth/logout` | Clears cookie + DB row |
| `useGetDashboardQuery()` | GET | `/api/dashboard` | Behind `RequireOwner`; `{stats[], upcoming[]}` |
| *(roll your own hook)* | POST SSE | `/api/chat` | 503 if no `SIMPLECAL_ANTHROPIC_API_KEY`; see below |

Event shape for SSE chat:

```
event: text
data: {"type":"text","text":"Reading "}

event: parse
data: {"type":"parse","parse":{"windows":[{"days":[4],"startMin":1020,"endMin":1440}],"durationMins":30}}

event: done
data: {"type":"done","usage":{...}}
```

## What's wired vs what isn't

**Wired** (calls live backend):
- `ProposalsPage` → `useGetProposalsQuery` (demonstration from last session)

**Not wired** (renders fixtures; see CAL-003 tasks for the list):
- Every other page
- The chat sidebar in every booking and admin screen
- Auth flow
- All mobile screens
- Calendar slot clicks don't do anything

## Where to start

```bash
cd /home/manuel/code/wesen/2026-04-21--cal-doodle
docmgr task list --ticket CAL-003 | head -10
git log --oneline | head -5
git status --short
```

**Pick up at Phase A1** — expand `bookingSlice` with the shape in
`design/01-implementation-plan.md` §3. That unblocks everything in
Phase A. Work phase by phase, commit per phase, update the ticket's
diary (create `reference/02-diary.md`) after each commit.

Tests to keep green:

```bash
go test ./...                          # backend
cd web && npm test                     # frontend
cd web && npx tsc --noEmit             # frontend typecheck
cd web && npm run build-storybook      # stories still compile
go build ./...                         # backend builds
```

## Known gotchas from CAL-002 (all written up in `../../CAL-002/reference/01-diary.md`)

- `time.Parse("2006-W01", …)` silently succeeds without parsing the
  week — use `fmt.Sscanf("%d-W%d", …)` then walk back to Monday.
- `go:embed public` requires the `pkg/web/public/` directory to exist
  and be non-empty — `generate.go` writes a `.embed-marker` file for
  this.
- Go 1.22 `ServeMux` method patterns (`GET /api/host/{slug}`) work fine
  but any stale orphan `simplecal serve` process will eat a port —
  always `pkill -f "simplecal serve"` before re-launching on the same
  port if tests hang.
- Sonnet 4.6 streaming: `*ssestream.Stream[anthropic.MessageStreamEventUnion]`
  is the concrete type from `client.Messages.NewStreaming`; use
  `stream.Next()` + `stream.Current().AsAny().(type)` switch.
- Error codes returned by confirm: 404 missing / 410 expired / 409
  already used — UI should distinguish.

## What to avoid changing

- The `parts.ts` registry and `data-part` / `data-tone` CSS scheme
  (CAL-001 invariant). New components should follow the same pattern.
- The RTK Query slice shapes — they match the Go backend's JSON. If
  you change one side, change the other.
- The ISO week parsing in `pkg/server/handlers_availability.go` —
  tricky to get right; tested.
- The embed path (`pkg/web/public`) — mirrors hair-booking's pattern.
- The magic-link flow — issue returns `{"ok":true}` even for unknown
  emails (to avoid enumeration). Don't change that.

## If you need to reset

```bash
# Kill processes
tmux kill-session -t simplecal 2>/dev/null
pkill -9 -f "simplecal serve" 2>/dev/null

# Blow away SQLite (loses holds/bookings; fixture host re-seeds on boot)
rm -f var/simplecal.db*

# Rebuild frontend embed
cd web && npm run build && cd ..
go generate ./pkg/web

# Restart
tmux new-session -d -s simplecal …   # (see §Starting above)
```

## Related documents

- `design/01-implementation-plan.md` — the CAL-003 plan
- `tasks.md` — every phase broken into granular tasks
- `../CAL-002/design/01-implementation-plan.md` — the Go backend plan
- `../CAL-002/reference/01-diary.md` — phase-by-phase build narrative
  with gotchas
- `../CAL-001/design/01-implementation-plan.md` — frontend plan
- `../CAL-001/reference/01-diary-first-pass-build.md` — frontend diary
- Repo `README.md` — quickstart
