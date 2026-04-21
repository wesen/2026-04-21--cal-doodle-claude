---
Title: SimpleCal Frontend ↔ Backend Wiring — Implementation Plan
Ticket: CAL-003
Status: active
Topics:
    - cal
    - frontend
    - backend
    - rtk-query
    - react
    - claude-api
DocType: plan
Intent: ""
Owners: []
RelatedFiles:
    - Path: pkg/chat/handler.go
      Note: SSE event shape is source of truth for useChatStream parser
    - Path: ttmp/2026/04/21/CAL-002/reference/01-diary.md
      Note: CAL-002 gotchas worth reading before touching the backend
    - Path: web/src/simplecal/apps/AdminApp.tsx
      Note: Phase B3 — wrap in <AuthGate>
    - Path: web/src/simplecal/components/ChatCard.tsx
      Note: Phase D2 — wire input to useChatStream
    - Path: web/src/simplecal/pages/admin/AvailabilityPage.tsx
      Note: Phase C2 — hours/rules CRUD
    - Path: web/src/simplecal/pages/admin/DashboardPage.tsx
      Note: Phase C1 — dashboard query
    - Path: web/src/simplecal/pages/auth/LoginPage.tsx
      Note: Phase B1 — magic-link mutation
    - Path: web/src/simplecal/pages/booking/ConfirmedPage.tsx
      Note: Phase A6 — read from slice
    - Path: web/src/simplecal/pages/booking/DetailsPage.tsx
      Note: Phase A5 — confirm mutation
    - Path: web/src/simplecal/pages/booking/EntryPage.tsx
      Note: Phase A2 target — wire useGetHostQuery
    - Path: web/src/simplecal/pages/booking/ProposalsPage.tsx
      Note: REFERENCE — only page wired so far
    - Path: web/src/simplecal/pages/booking/SlotPickedPage.tsx
      Note: Phase A4 — hold mutation + countdown
    - Path: web/src/simplecal/store/api/authApi.ts
      Note: magic-link + me + logout hooks
    - Path: web/src/simplecal/store/api/availabilityApi.ts
      Note: hours + rules hooks
    - Path: web/src/simplecal/store/api/bookingApi.ts
      Note: RTK Query booking hooks — already defined
    - Path: web/src/simplecal/store/api/dashboardApi.ts
      Note: dashboard hook
    - Path: web/src/simplecal/store/bookingSlice.ts
      Note: Phase A1 — expand with host/week/dur/slot/hold/chat state
ExternalSources: []
Summary: Plan for turning the simplecal React frontend from fixture-rendering into a live client of the Go backend — RTK Query hooks on every page, magic-link auth wired end-to-end, and SSE chat streaming.
LastUpdated: 0001-01-01T00:00:00Z
WhatFor: ""
WhenToUse: ""
---


# SimpleCal Frontend ↔ Backend Wiring — Implementation Plan

## 1 · Where we start

CAL-001 shipped the React frontend (all 22 screens render from
`data/fixtures.ts`). CAL-002 shipped the Go backend (10 endpoints, all
smoke-tested end-to-end against a fresh SQLite). Vite's dev proxy
already routes `/api/*` and `/auth/*` to the Go server on `:8080`.

The missing link is the React components. The RTK Query slices under
`web/src/simplecal/store/api/` are fully typed and export hooks
(`useGetHostQuery`, `useGetProposalsQuery`, `useHoldSlotMutation`,
`useConfirmBookingMutation`, `useGetDashboardQuery`,
`useRequestMagicLinkMutation`, `useVerifyMagicLinkMutation`,
`useMeQuery`, `useLogoutMutation`, `useGetWeeklyHoursQuery`,
`useGetRulesQuery`, `useAddRuleMutation`, `useRemoveRuleMutation`), but
only **one page** (`ProposalsPage`) calls any of them. Every other
screen still renders static fixtures.

This ticket replaces the fixtures, introduces state that survives across
screens (selected slot, active hold, authenticated host), and wires up
the chat streaming UI.

## 2 · Target outcomes

- The **booking flow** hero path (`Entry → Parsing → Proposals →
  Slot picked → Details → Confirmed`) round-trips through the Go
  backend with no static data: host profile, proposal slots, holds,
  confirmations, and conflict detection all come from HTTP.
- The **auth flow** (`Signup → Login → magic-link → Admin`) round-trips
  through `/api/auth/*`. Admin screens gate on `useMeQuery` returning 401.
- The **admin flow** (`Dashboard → Event types → Availability →
  Integrations → Settings`) reads live data where endpoints exist;
  CRUD for rules works.
- The **chat sidebar** streams SSE from `POST /api/chat`, rendering
  text deltas into message bubbles and parsing `parse_availability`
  tool-use events into calendar slots.
- Mobile screens mirror the desktop wiring (same hooks, phone layout).

## 3 · Shape of the solution

### State model

`bookingSlice` already exists but is empty. Expand it:

```ts
interface BookingState {
  hostSlug: string;           // currently "shawn" (hard-coded for v1)
  week: string;               // "2026-Www" — ISO week
  durationMins: number;       // default 30
  selectedSlot: ProposalSlot | null;
  activeHold: HoldResponse | null;
  chatDraft: string;
  chatMessages: ChatTurn[];
  chatParsed: ParseWindow[];  // last parse_availability payload
}
```

Actions:
- `setHostSlug(slug)` / `setWeek(week)` / `setDuration(mins)`
- `selectSlot(slot)` — fires `useHoldSlotMutation` via a thunk
- `holdAcquired(hold)` — records expiresAt for countdown
- `bookingConfirmed(booking)` — clears selectedSlot + hold
- `chatAppendText({ role, text })`
- `chatSetParsed(windows)`
- `reset()`

### Auth gating

Wrap `AdminApp` in an `<AuthGate>` that:
1. Calls `useMeQuery()`; if 401, renders `<LoginPage>` instead.
2. If 200, renders the admin shell; a logout button dispatches
   `useLogoutMutation` and invalidates the `Me` tag.

The magic-link verification already redirects to `/admin` server-side,
so the second page load will have the cookie.

### Chat streaming

RTK Query doesn't natively stream SSE, so roll a `useChatStream` hook
outside the query layer:

```ts
function useChatStream(): {
  send: (message: string) => void;
  messages: ChatTurn[];
  parsed: ParseWindow[] | null;
  streaming: boolean;
  error: string | null;
}
```

Internally it uses `EventSource` or a manual `fetch` with a streaming
reader; on each `event: text` it appends to the latest assistant
message, on `event: parse` it dispatches `chatSetParsed`, on
`event: done` it flips `streaming` false.

### Week navigation

Today every screen hardcodes `week: "2026-W17"`. Replace with a
selector `const week = useAppSelector((s) => s.booking.week)` defaulting
to the current ISO week; `WeekHead`'s arrow buttons dispatch
`setWeek`.

## 4 · Build order (one phase per commit)

### Phase A — Booking hero path

**A1 · Expand `bookingSlice`** with the state model in §3.

**A2 · Wire `EntryPage`** to `useGetHostQuery(hostSlug)`. Replace the
hard-coded `blurb` in `<Host>` with `data?.blurb ?? <loading>`. If 404,
render the Empty-state fallback.

**A3 · Keep `ProposalsPage` as reference** (already wired in a
demonstration commit on main — see `git log | grep wire one page`).
Change its week source from hardcoded `"2026-W17"` to
`useAppSelector((s) => s.booking.week)`.

**A4 · Wire `SlotPickedPage`**: on calendar slot click, dispatch a
thunk that calls `useHoldSlotMutation`, then stores the `HoldResponse`
in `booking.activeHold`. Show a live countdown from `expiresAt`. On
409 Conflict route to `<ConflictPage>` (can detect via RTK Query's
`error.status`).

**A5 · Wire `DetailsPage` form** to `useConfirmBookingMutation`. Form
state: name, email, notes. On success dispatch `bookingConfirmed(r)`
and route to `<ConfirmedPage>` rendering the returned booking.

**A6 · Wire `ConfirmedPage`** to consume `state.booking.*` (the
confirmed `Booking` + host profile). Handle the case where the user
lands here directly (no state) → re-fetch via `useGetBookingQuery`
(new endpoint needed on backend — or redirect to `EntryPage`).

**A7 · Wire `RefinePage` / `EmptyPage`** to show the proposals count
from RTK Query data and graceful loading states.

**Commit:** `CAL-003 Phase A: Live booking flow (entry → confirmed)`

### Phase B — Auth flow

**B1 · Wire `LoginPage`** form submit to
`useRequestMagicLinkMutation`. On success show "Check your email (or
the server log in dev) for the link" inline. Show the form error on 400.

**B2 · Wire `SignupPage`** — same as Login but posts to
`/api/auth/magic-link` (the backend doesn't currently distinguish
signup vs login). Add a note that for v1 we only support existing
hosts; real signup is deferred.

**B3 · Build `<AuthGate>`** component that calls `useMeQuery()` and
either renders children or redirects to `/login`. Apply to `AdminApp`.

**B4 · Wire logout** — add a Logout menu item in `TopRail` trailing
slot when authenticated. Dispatches `useLogoutMutation` + clears
cookies client-side.

**B5 · Handle verify landing** — the server redirects to `/admin` after
verify, but the app doesn't know `useMeQuery` should re-fetch. Bust
the cache on mount of `/admin` by dispatching
`simplecalApi.util.invalidateTags(["Me"])`.

**Commit:** `CAL-003 Phase B: Magic-link auth gate for admin`

### Phase C — Admin screens

**C1 · Wire `DashboardPage`** to `useGetDashboardQuery()`. Stats cards
read `data.stats[]`, upcoming list reads `data.upcoming[]`. Show a
skeleton during `isLoading`.

**C2 · Wire `AvailabilityPage`**: weekly hours from
`useGetWeeklyHoursQuery(hostSlug)`, rules from
`useGetRulesQuery(hostSlug)`. Chip dismiss button fires
`useRemoveRuleMutation`; input submit fires `useAddRuleMutation`.

**C3 · Wire `EventTypesPage`** to `useGetEventTypesQuery` (new hook —
backend endpoint already exists at `GET /api/event-types?host=slug`).

**C4 · `IntegrationsPage` / `SettingsPage`** — no backend endpoints
yet; leave fixtures + add a "read-only preview, wiring deferred" note.

**Commit:** `CAL-003 Phase C: Admin dashboard + availability live`

### Phase D — Chat / SSE streaming

**D1 · Build `useChatStream` hook** under
`web/src/simplecal/store/useChatStream.ts`. Uses `fetch` + a streaming
reader (not `EventSource`, which can't send JSON bodies). Parses the
`event: <type>\ndata: <json>\n\n` framing; dispatches:
- `chatAppendText` for text deltas
- `chatSetParsed` for parse events
- Sets `streaming=false` on done
- Surfaces errors on 503 ("chat not configured") distinctly from
  network errors.

**D2 · Wire `ChatCard` input** to submit via `useChatStream`. Caret
blink becomes a real text input. Stream assistant replies into the
message list.

**D3 · Bind parse events to calendar**: when `chatParsed` changes,
filter `useGetProposalsQuery` results to only the windows the user
specified, or pass `parsed` as an overlay to `Calendar`.

**D4 · Gracefully handle 503** — if no API key, chat input shows
"chat disabled (no API key)" disabled state with a tooltip pointing
at `SIMPLECAL_ANTHROPIC_API_KEY`.

**D5 · `AvailabilityPage` chat** — same hook, but parsed events
dispatch `useAddRuleMutation` with the raw user text and slate tone.

**Commit:** `CAL-003 Phase D: Live chat streaming with parse_availability`

### Phase E — Mobile

**E1 · `MobileBookingPage`** — same wiring as `EntryPage` +
`ProposalsPage` combined.

**E2 · `MobileChatPage`** — full-screen chat via `useChatStream`.

**E3 · `MobileConfirmedPage`** / `MobileDashboardPage` / `MobileLoginPage`
— same hooks as desktop siblings.

**Commit:** `CAL-003 Phase E: Mobile screens wired`

### Phase F — Polish & E2E

**F1 · Loading/error boundaries** — consistent skeleton + error banner.

**F2 · Week navigation** — `WeekHead` arrow buttons dispatch `setWeek`,
replacing the hardcoded `2026-W17`.

**F3 · Toasts** — small toast component for success/error messages
(booking confirmed, hold expired, network error).

**F4 · End-to-end test** — Playwright script that: creates a booking
(no auth needed), logs in as Shawn, visits the dashboard, books a
second time, verifies the first booking appears in upcoming.

**F5 · Update frontend vitest suite** to cover the new pages using
MSW for API mocking.

**Commit:** `CAL-003 Phase F: Loading states, week nav, E2E test`

## 5 · Minimum useful slice

If we need to ship something before completing the plan, the
smallest shippable wiring is **Phase A** alone. That unlocks:
- Real booking flow against real SQLite
- A demonstrable end-to-end loop
- Everything else remaining fixture-based is OK for a demo

Phases B, C, D, E, F are additive.

## 6 · Risks & decisions to revisit

- **No booking-by-id endpoint.** `ConfirmedPage` needs the booking to
  display. Either: (a) pass the booking through component state,
  (b) add `GET /api/bookings/:id` to backend, or (c) store the last
  confirmed booking in `localStorage` so the confirmed page survives
  a refresh. Go with (c) for v1.
- **Host slug hardcoding.** Everything assumes `shawn`. Fine for v1;
  future work is a `:slug` route pattern via React Router (not in
  stack today).
- **Week default.** Currently hardcoded `2026-W17` across pages. The
  real app should default to the current ISO week. Cheap fix in
  Phase F2.
- **Chat without API key.** In dev without
  `SIMPLECAL_ANTHROPIC_API_KEY`, `/api/chat` returns 503. The UI
  should handle this gracefully — don't disable the whole chat card,
  just the input, with a tooltip.
- **SSE through Vite proxy.** Vite's default proxy handles SSE, but
  chunked responses need `proxy.changeOrigin = true` and
  `proxy.ws = true` is a no-op for SSE. Verify in Phase D1 before
  sinking time.

## 7 · Definition of done

- Every page that has a corresponding backend endpoint renders live
  data with loading + error states (Phases A–C).
- Magic-link auth round-trips; logout clears session (Phase B).
- Chat sends user messages and streams assistant replies into the
  conversation (Phase D).
- Mobile mirrors desktop behaviour (Phase E).
- One end-to-end Playwright test covers the happy booking path
  (Phase F).
- `npm run typecheck`, `npm test`, `make test`, `make build`,
  `npm run build-storybook` all green.
- README updated with the wired dev flow.
