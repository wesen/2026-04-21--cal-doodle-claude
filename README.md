# simplecal

A minimal Cal.com / Doodle clone: guests book meetings with a host, and a
persistent chat sidebar lets them describe availability in plain English
(*"free Fridays after 5, Saturdays before dinner"*). Claude parses that into
proposal windows on the calendar, and a confirmed slot becomes a real booking.

Single Go binary (`simplecal`) serves:

- The embedded React SPA from `/`
- JSON API on `/api/*`
- Magic-link auth on `/api/auth/*`
- Streaming chat on `POST /api/chat` (SSE)

## Quickstart (60 seconds)

```bash
# 1. Build the frontend once so it can be embedded in the Go binary
cd web && npm install && npm run build && cd ..

# 2. Copy the built SPA into the Go embed directory
go generate ./pkg/web

# 3. Run the server (creates ./var/simplecal.db + seeds host "shawn")
make run
```

Visit <http://127.0.0.1:8080/>. You'll see the booking flow backed by a
fresh SQLite database containing a seed host (`shawn@goodco.xyz`).

## Development (two-process loop)

Run Vite + the Go backend side by side so frontend edits hot-reload while
API changes rebuild the Go binary:

```bash
# Terminal 1 — Vite on :5173
cd web && npm run dev

# Terminal 2 — Go on :8080, proxying /, /assets, /index.html to Vite
make run-dev
```

`make run-dev` passes `--frontend-dev-proxy-url http://127.0.0.1:5173` so
non-`/api` traffic is reverse-proxied to Vite. Your edits under `web/src`
trigger HMR; your edits under `pkg/` or `cmd/` require a Go rebuild.

## Configuration

All settings read from CLI flags **and** the corresponding `SIMPLECAL_*`
env var. Run `simplecal serve --help` for the full list.

| Flag | Env var | Default | Notes |
|---|---|---|---|
| `--database-url` | `SIMPLECAL_DATABASE_URL` | `./var/simplecal.db` | SQLite file path |
| `--session-secret` | `SIMPLECAL_SESSION_SECRET` | *(dev fallback)* | HMAC secret for session cookies — set in prod |
| `--anthropic-api-key` | `SIMPLECAL_ANTHROPIC_API_KEY` or `ANTHROPIC_API_KEY` | *(unset)* | If empty, `POST /api/chat` returns 503 |
| `--frontend-dev-proxy-url` | `SIMPLECAL_FRONTEND_DEV_PROXY_URL` | *(empty)* | When set, proxy non-API traffic to Vite |
| `--public-base-url` | `SIMPLECAL_PUBLIC_BASE_URL` | `http://127.0.0.1:8080` | Used in magic-link URLs |
| `--auto-migrate` | — | `true` | Run embedded migrations on boot |

## How the pieces fit

```
browser ─▶ Vite (dev) ─▶ simplecal (Go) ─▶ SQLite (./var/simplecal.db)
                           │
                           └─▶ Claude API (/api/chat NLU)
```

- `pkg/server` — HTTP routing, SPA embed, access log, graceful shutdown
- `pkg/config` — Glazed section for settings (env + flags)
- `pkg/db` — SQLite via `modernc.org/sqlite` (pure Go, no CGO) + embedded migrations
- `pkg/hosts`, `pkg/availability`, `pkg/bookings` — domain layer
- `pkg/auth` — magic-link tokens + HMAC-signed session cookies
- `pkg/chat` — Anthropic SDK wrapper + `parse_availability` tool +
  SSE handler
- `pkg/web` — `//go:embed public` of the built SPA; `go generate` copies
  `web/dist` → `pkg/web/public`

## Testing

```bash
make test          # go test ./...
cd web && npm test # vitest (frontend smoke tests)
```

## Deployment

Single-binary ship: `make build` produces `simplecal` with the SPA
embedded. `goreleaser` config supports linux/darwin × amd64/arm64.

## Magic-link auth (dev)

The dev mailer logs magic-link URLs to stderr instead of emailing them:

```bash
curl -X POST http://127.0.0.1:8080/api/auth/magic-link \
  -H 'Content-Type: application/json' \
  -d '{"email":"shawn@goodco.xyz"}'

# Server log:
# WRN [dev] magic-link would be emailed email=shawn@goodco.xyz link=http://127.0.0.1:8080/api/auth/verify?token=…

# Click the link → cookie is set → GET /api/auth/me returns {"hostId":1}
```

## Chat / NLU

Set `SIMPLECAL_ANTHROPIC_API_KEY` (or `ANTHROPIC_API_KEY`). The handler
streams SSE frames:

```
event: text
data: {"type":"text","text":"Reading "}

event: text
data: {"type":"text","text":"your request…"}

event: parse
data: {"type":"parse","parse":{"windows":[{"days":[4],"startMin":1020,"endMin":1440}],"durationMins":30}}

event: done
data: {"type":"done","usage":{"inputTokens":420,"outputTokens":42}}
```

If the key isn't set, the endpoint returns `503 {"error":"chat not configured — set SIMPLECAL_ANTHROPIC_API_KEY"}`.

## Frontend wiring

Every booking screen is wired to the backend through RTK Query hooks:

| Page | Hook(s) | Notes |
|---|---|---|
| Entry | `useGetHostQuery`, `useGetProposalsQuery` | host blurb + live opening count |
| Proposals | `useGetProposalsQuery` | clickable slots, chat parse overlays windows |
| Slot picked | `useHoldSlotMutation` | 10-min countdown, 409 → conflict |
| Details | `useConfirmBookingMutation` | 404/410/409 distinguished |
| Confirmed | slice + localStorage | survives refresh |
| Dashboard | `useGetDashboardQuery` | behind `<AuthGate>` |
| Availability | `useGetWeeklyHoursQuery`, `useGetRulesQuery`, `useAddRuleMutation`, `useRemoveRuleMutation` | chip dismiss CRUDs rules |
| Event types | `useGetEventTypesQuery` | read-only in v1 |
| Login / Signup | `useRequestMagicLinkMutation` | inline confirmation |

Chat streams through `useChatStream` (web/src/simplecal/store/useChatStream.ts) — a hand-rolled fetch-based SSE parser that dispatches slice actions (`chatAppendAssistantDelta`, `chatSetParsed`) as frames arrive. Drop in the `<LiveChatCard>` component to pick up streaming chat + 503 handling + parsed-window summary.

Week navigation is slice-driven: `setWeek("2026-Www")` updates every page reading `state.booking.week`. `WeekHead` arrows shift ±1 week; "Today" resets to the current ISO week.

## Tickets

- `ttmp/2026/04/21/CAL-001/` — frontend (Claude Design → React)
- `ttmp/2026/04/21/CAL-002/` — Go backend
- `ttmp/2026/04/21/CAL-003/` — frontend ↔ backend wiring (this ticket)

Use `docmgr list tickets` and `docmgr task list --ticket CAL-003` to explore.
