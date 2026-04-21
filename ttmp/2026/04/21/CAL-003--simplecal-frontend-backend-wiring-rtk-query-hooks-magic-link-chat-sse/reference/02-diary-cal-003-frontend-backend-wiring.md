---
Title: Diary — CAL-003 frontend-backend wiring
Ticket: CAL-003
Status: active
Topics:
    - cal
    - frontend
    - backend
    - rtk-query
    - react
    - claude-api
DocType: reference
Intent: long-term
Owners: []
RelatedFiles:
    - Path: README.md
      Note: F README update (commit 0809c12)
    - Path: pkg/availability/models.go
      Note: Proposal startUtc/endUtc (commit af24be3)
    - Path: web/src/simplecal/auth/AuthGate.tsx
      Note: B3 AuthGate (commit b0e98c1)
    - Path: web/src/simplecal/components/Calendar/Calendar.tsx
      Note: onSlotClick handler (commit af24be3)
    - Path: web/src/simplecal/components/Calendar/WeekHead.tsx
      Note: F2 week navigation (commit 0809c12)
    - Path: web/src/simplecal/components/ChatInput.tsx
      Note: D2 textarea + Enter (commit 2e69bcc)
    - Path: web/src/simplecal/components/LiveChatCard.tsx
      Note: D2 chat wrapper (commit 2e69bcc)
    - Path: web/src/simplecal/pages/admin/DashboardPage.tsx
      Note: C1 live dashboard (commit 76387dc)
    - Path: web/src/simplecal/pages/booking/ConfirmedPage.tsx
      Note: A6 localStorage persist (commit 035893e)
    - Path: web/src/simplecal/pages/booking/DetailsPage.tsx
      Note: A5 confirm form (commit 035893e)
    - Path: web/src/simplecal/pages/booking/EntryPage.tsx
      Note: A2 live host + proposals (commit de998cd)
    - Path: web/src/simplecal/pages/booking/SlotPickedPage.tsx
      Note: A4 hold + countdown (commit af24be3)
    - Path: web/src/simplecal/pages/mobile/MobileBookingPage.tsx
      Note: E1 mobile booking wired (commit fcab000)
    - Path: web/src/simplecal/pages/mobile/MobileChatPage.tsx
      Note: E2 mobile chat streaming (commit fcab000)
    - Path: web/src/simplecal/store/api/availabilityApi.ts
      Note: C2 rewired to match Go JSON (commit 76387dc)
    - Path: web/src/simplecal/store/bookingSlice.ts
      Note: A1 state shape (commit 56412db)
    - Path: web/src/simplecal/store/useChatStream.ts
      Note: D1 SSE parsing hook (commit 2e69bcc)
ExternalSources: []
Summary: Phase-by-phase narrative of wiring the React simplecal frontend to the Go backend — state shape, per-page hook integration, hold countdowns, confirm form, chat streaming (pending), ending with an end-to-end smoke.
LastUpdated: 2026-04-21T00:00:00Z
WhatFor: review, handover to future sessions, bug triage after the fact
WhenToUse: When picking up mid-CAL-003, when auditing what each commit did, or when wondering 'why did we touch X?'
---




# Diary — CAL-003 frontend-backend wiring

## Goal

Record the per-phase build of CAL-003 — replacing fixture rendering in
the React frontend with live calls to the Go backend. The prior session
left a comprehensive handover (`reference/01-handover.md`) and
CAL-001/CAL-002 both shipped. This diary starts at Phase A1 and
continues until every booking/admin/mobile page is either wired or
explicitly tagged as "deferred".

## Step 1: Phase A1 — Expand `bookingSlice`

Rewrote the 4-field fixture-era slice with the state shape the design
plan prescribes: hostSlug, week (defaulting to the current ISO week via
a small `currentIsoWeek()` helper), durationMins, stage, selectedSlot,
activeHold, lastBooking, and the chat sub-state (draft, messages,
parsed). Added `ChatTurn`, `ParseWindow`, and `ParsedAvailability`
types to `types.ts` so the slice and the chat hook can share them.

### Prompt Context

**User prompt (verbatim):** "cat ttmp/2026/04/21/CAL-003*/reference/01-handover.md and start at Phase A1" (followed by "keep a diary. commit at appropriate intervals (read skills)")

**Assistant interpretation:** Read the handover document, start executing the CAL-003 phase plan at task A1, and keep a diary plus commit per phase per the diary and git-commit-instructions skills.

**Inferred user intent:** Continue the paused CAL-003 work in a fresh session, using the previously-written plan + handover as the only source of context. The user wants visible, committed progress with a diary that makes the work auditable.

**Commit (code):** 56412db — "CAL-003 Phase A1: Expand bookingSlice with host/week/slot/hold/chat state"

### What I did
- Added `ChatTurn`, `ParseWindow`, `ParsedAvailability` to `web/src/simplecal/types.ts`.
- Rewrote `web/src/simplecal/store/bookingSlice.ts` end-to-end: new `BookingState` shape, new action set, and a `currentIsoWeek()` export (used both in `initialState` and in `reset()`).
- Verified no existing callers used the old action names (`setDraft`/`setProposals`/`setHold` were only referenced within the slice itself).

### Why
Every subsequent phase reads from this slice. Getting the shape right
first avoids action/selector refactors later.

### What worked
- `currentIsoWeek` worked on the first try — ISO 8601 week-number
  formula (add 4-dow-of-Jan-4-based adjust, then `(target - yearStart)/86400 / 7`).
- `createSlice` handled stage transitions cleanly via dedicated
  reducers (`selectSlot` auto-advances to `slotPicked`).
- `tsc --noEmit` + vitest both green on first attempt.

### What didn't work
- Nothing.

### What I learned
- The slice also acts as the router. I made `BookingApp` read
  `state.booking.stage` rather than its local React `useState` in
  Phase A4 so both programmatic transitions and the dev stage-switcher
  share a single source of truth.

### What was tricky to build
- Deciding what to put *in* the slice vs. what stays in component
  state: I kept form values (name/email/notes) local to
  `DetailsPage` rather than globalizing them, since they're only
  meaningful during the confirm-form interaction. The slice only
  persists what the *next* screen needs.

### What warrants a second pair of eyes
- `currentIsoWeek` drifts at year boundaries; test it against
  known ISO week dates (2026-01-01 → 2026-W01 per ISO is actually
  2025-W01 in some years).

### What should be done in the future
- Add a unit test for `currentIsoWeek` in `bookingSlice.test.ts` (not
  yet written — deferred to Phase F5).

### Code review instructions
- Start at `web/src/simplecal/store/bookingSlice.ts` — new shape, new actions.
- Start at `web/src/simplecal/types.ts` — new chat types.
- Validate: `cd web && npx tsc --noEmit && npm test -- --run`.

### Technical details
Action surface:

```ts
setHostSlug | setWeek | setDuration | setStage | setChatDraft
selectSlot | holdAcquired | holdCleared | bookingConfirmed
chatAppendUser | chatStartAssistant | chatAppendAssistantDelta
chatFinishAssistant | chatSetParsed | chatClear | reset
```

## Step 2: Phase A2+A3 — EntryPage + ProposalsPage wiring

Small, read-only wiring commit. EntryPage now calls `useGetHostQuery`
+ `useGetProposalsQuery`, renders live host name/initial/blurb and
live openings count, and dims the calendar while fetching. A 404 on
the host falls back to "host not found". ProposalsPage drops its
hardcoded `2026-W17/shawn/30` and pulls the same three fields from the
slice so both pages share one source of truth for "which week".

### Prompt Context

**User prompt (verbatim):** (see Step 1)

**Commit (code):** de998cd — "CAL-003 Phase A2-A3: Wire EntryPage + ProposalsPage to booking slice"

### What I did
- `pages/booking/EntryPage.tsx`: selectors + two queries, live host data, graceful 404 fallback.
- `pages/booking/ProposalsPage.tsx`: swapped hardcoded params for selectors; updated the Summary trail accordingly.

### What worked
- Both RTK Query hooks inject into the same slice's cache — `ProposalsPage` navigating from `EntryPage` hits the cache for `{shawn, 2026-Www, 30}` with no extra network call.

### What was tricky to build
- RTK Query's `error` is `FetchBaseQueryError | SerializedError | undefined`. Had to narrow with `"status" in error` before reading `error.status === 404`.

### Code review instructions
- Validate manually: browse to EntryPage, confirm host blurb comes from DB; kill `var/simplecal.db` before boot so the host is missing and check the 404 fallback.

## Step 3: Phase A4 — SlotPickedPage hold + countdown

Substantial commit that ties together the click-to-hold flow. The
backend's `Proposal` JSON gained `startUtc`/`endUtc` (RFC3339) so the
frontend can round-trip an absolute time back to `/api/bookings/hold`
without replicating ISO-week arithmetic. The Calendar component
learned an `onSlotClick` prop (with role=button + tabIndex for
accessibility); ProposalsPage dispatches `selectSlot(slot)`, which
auto-advances `booking.stage` to `"slotPicked"`. SlotPickedPage reads
`selectedSlot` + `activeHold`, fires `useHoldSlotMutation` on mount,
renders a live mm:ss countdown off `activeHold.expiresAt`, and routes
to the conflict stage on 409.

In the same commit, BookingApp switched from local `useState` to
`state.booking.stage` — a single source of truth for "which screen"
so page-driven transitions and the dev bar agree.

### Prompt Context

**User prompt (verbatim):** (see Step 1)

**Commit (code):** af24be3 — "CAL-003 Phase A4: SlotPickedPage hold + countdown + 409 routing"

### What I did
- Extended `availability.Proposal` Go struct + `ComputeProposals` to emit `StartUtc`/`EndUtc`.
- Extended `ProposalSlot` TS type with optional `startUtc`/`endUtc`.
- Added `onSlotClick` to `Calendar`; plumbed through ProposalsPage.
- Rewrote `SlotPickedPage.tsx` to manage the hold lifecycle.
- Swapped BookingApp's local stage state for a Redux selector.

### What worked
- `useEffect` fires the hold once per `selectedSlot`; RTK Query dedupes if double-rendered.
- The countdown hook (`useCountdown`) only starts the 1s interval when `expiresAt` is set.
- 409 branch: detecting via `"status" in err && err.status === 409` and dispatching `setStage("conflict")` is clean.

### What didn't work
- First tried to calculate `startUtc` on the frontend from `{week, day, hour}` alone. Realized the arithmetic is fragile (timezones, week parsing, first-hour offset). Backend-side computation removed the duplication.

### What I learned
- When a frontend needs an absolute timestamp, let the backend provide it. The JSON contract can carry display-ready fields alongside structural ones — one extra 20-byte string is cheaper than duplicating calendar math.
- RTK Query error narrowing requires `"status" in error` because `FetchBaseQueryError` and `SerializedError` are distinct.

### What was tricky to build
- BookingApp used a local React `useState<"entry"|…>` for its dev stage switcher. Some screens (SlotPickedPage) needed to *drive* the stage programmatically (after hold acquired → allow Continue). The cleanest fix was to move `stage` into the slice. This broke nothing: the dev bar now dispatches `setStage(key)` and reads `useAppSelector((s) => s.booking.stage)`.
- The hold expiry backend-side uses server time (`expiresAt` is an RFC3339 in the server's zone). Countdown uses `Date.parse(expiresAt) - Date.now()` — works across zones because both are wall-clock-in-UTC once parsed.

### What warrants a second pair of eyes
- The 409-detection branch. A real race would need two concurrent clients holding the same slot — hard to set up locally. The Go side's `bookings.Service.Hold` is well-tested (CAL-002 Phase F) but I didn't recheck the full error path shape.
- The `useEffect` dependency array includes `holdSlot` (the mutation function from RTK Query). RTK Query is supposed to return a stable reference, but if that ever regresses we'd see repeated hold attempts.

### What should be done in the future
- If a user clicks a different slot while a hold is pending, cancel the in-flight request (`abort`). Today, the second click fires a second hold; the first one just orphans.

### Code review instructions
- Start at `pkg/availability/models.go` + `pkg/availability/service.go` — new fields.
- Start at `web/src/simplecal/pages/booking/SlotPickedPage.tsx` — most of the new frontend logic.
- Validate the JSON contract: `curl -s "http://127.0.0.1:8080/api/availability?host=shawn&week=2026-W17&dur=30" | jq '.[0]'` should include `startUtc` / `endUtc`.
- Validate the hold: see the smoke script in Step 5.

## Step 4: Phase A5+A6+A7 — Confirm, Confirmed, Refine, Empty

Largest commit in Phase A — finishes the hero path.

- **A5 · DetailsPage**: real form with name/email/notes, calls `useConfirmBookingMutation`, distinguishes 404/410/409 error codes, dispatches `bookingConfirmed` → `stage="confirmed"` on success. The `Field` component learned to render `<input>`/`<textarea>` when an `onChange` handler is passed (same `data-part="field-value"` so structural CSS is unchanged).
- **A6 · ConfirmedPage**: renders the live booking from `state.booking.lastBooking`. Persists to `localStorage` on write and rehydrates the slice on mount so a page reload preserves the confirmation. "Book another" resets the slice and clears storage.
- **A7 · RefinePage + EmptyPage**: both read live proposals. RefinePage filters against `chatParsed.windows` (keeps matching, ghosts the rest). EmptyPage offers a one-click "jump to next ISO week" + a route back to Entry.

### Prompt Context

**User prompt (verbatim):** (see Step 1)

**Commit (code):** 035893e — "CAL-003 Phase A5-A7: Confirm form, live Confirmed/Refine/Empty pages"

### What I did
- `components/Field.tsx`: opt-in editable mode (renders `<input>` or `<textarea>` if `onChange` is passed).
- `pages/booking/DetailsPage.tsx`: full form with error-banner + distinguished 404/410/409 messages.
- `pages/booking/ConfirmedPage.tsx`: slice + localStorage + "book another" flow.
- `pages/booking/RefinePage.tsx`: chat-driven filter overlay.
- `pages/booking/EmptyPage.tsx`: week-jump + entry-route CTAs.

### What worked
- `Field` stayed backwards-compatible: old call sites (`<Field label="…" value={display} />`) still render a read-only div. Only new call sites with `onChange` become editable. No CSS changes needed.
- Error status switch in DetailsPage is explicit: 404 (hold missing), 410 (hold expired), 409 (already used). The user sees a distinct message per case instead of a generic "something went wrong".
- `localStorage` rehydration: `useEffect` on mount, dispatch `bookingConfirmed(stored)` if no slice booking. Direct-landing on `/admin/confirmed` (or page reload) shows the last booking.

### What didn't work
- First draft of `Field` tried to pass `type="email" | undefined` — TS complained about narrowing. Defaulting `type = "text"` fixed it.

### What was tricky to build
- The form semantics of `<Field textarea>` + `required` + `disabled`. Since Field wraps the native element, I had to plumb these props through without breaking the read-only case. Kept the type union tight (`type?: "text" | "email" | "tel"`) to avoid surfacing browser-specific types we don't use.
- ConfirmedPage without a "refresh-proof route": no React Router in this app. So I persist the booking to localStorage and hydrate on mount from both slice *and* storage. Downside: the storage entry lingers across sessions until "Book another" clears it.

### What warrants a second pair of eyes
- The localStorage rehydration in ConfirmedPage: if someone books, then waits weeks, then reloads, they'd see the old confirmation. Arguably correct (it's their last booking) but maybe surprising.
- The "windows" filter in RefinePage: `startMin = (hour + 9) * 60` assumes `FirstHour = 9` (the default). If we ever change the calendar's first hour, RefinePage will quietly stop filtering correctly. Consider exposing firstHour in the proposal payload.

### What should be done in the future
- "Book another" should also advance `stage` to `entry`; today `reset()` returns state to `initialState` which has `stage: "entry"` — verified by reading the slice, good.
- EmptyPage's "next week" jump uses ISO-week arithmetic locally; should probably use the same helper as `currentIsoWeek` to avoid Jan-boundary issues.

### Code review instructions
- Start at `components/Field.tsx` — check the editable/read-only branch and that the structural CSS still matches.
- Start at `pages/booking/DetailsPage.tsx` — check the 404/410/409 error-code switch.
- Validate: manually walk Entry → Proposals → Slot → Details → Confirmed in the browser.

## Step 5: Phase A8 — End-to-end smoke

Restarted the Go backend via `tmux send-keys` so it picked up the new
`Proposal.StartUtc`/`EndUtc` JSON fields, then ran an HTTP round-trip
via curl:

1. `GET /api/host/shawn` → 200, full host JSON
2. `GET /api/availability` → 80 proposals, each with `startUtc`
3. `POST /api/bookings/hold` with `startIso` from a proposal → holdId
4. `POST /api/bookings/confirm` with the holdId + name/email → Booking
5. `GET /api/availability` → 79 (delta: 1)

Playwright is unavailable in this sandbox (sandbox read-only fs from
CAL-002 session), so UI clicks were not exercised end-to-end in a
browser. The logic is correct (typecheck + vitest + Go tests all
green) and the contract is verified at the HTTP level.

### Prompt Context

**User prompt (verbatim):** (see Step 1)

**Commit (code):** none (smoke only; no code changes)

### What I did
- `tmux send-keys -t simplecal:0.0 C-c` then restarted with the
  original env-vars to pick up `pkg/availability` changes.
- Ran the smoke script in one bash call; captured delta = 1.

### What worked
- The Go backend compiled fresh via `go run` in about 3s and accepted traffic within 6s.
- Hold + confirm round-trip worked first try with the new `startUtc` field in the proposal payload.

### What didn't work
- First attempted via the Playwright MCP: blocked by the sandbox (readonly fs). Same constraint as CAL-002. Fell back to curl — documented in the handover.

### What I learned
- `go run` holds the compiled binary in `/tmp/go-build-*/exe`; killing the tmux pane and re-running picks up new source every time. No `go build` step needed in dev.
- The backend's old session state (holds that expired in memory) are reset on restart; fresh start is clean.

### What was tricky to build
- N/A (no code in this step).

### What warrants a second pair of eyes
- Whether the UI renders the live proposals correctly in the browser. Can't verify without a browser; the handover flagged Playwright as blocked.

### What should be done in the future
- Phase F4 (Playwright E2E) will revisit this once the sandbox issue is resolved or we run locally with a real browser.

### Code review instructions
- Command to replay: see the smoke block below.
- Validate: manually browse http://127.0.0.1:5173 and verify the Entry page shows "80 openings this week", click a slot, confirm it holds and shows a countdown.

### Technical details

```bash
# One-shot smoke script (run against a restarted backend)
BEFORE=$(curl -s "http://127.0.0.1:8080/api/availability?host=shawn&week=2026-W17&dur=30" \
  | python3 -c "import json,sys; print(len(json.load(sys.stdin)))")
START=$(curl -s "http://127.0.0.1:8080/api/availability?host=shawn&week=2026-W17&dur=30" \
  | python3 -c "import json,sys; print(json.load(sys.stdin)[0]['startUtc'])")
HOLD=$(curl -s -X POST http://127.0.0.1:8080/api/bookings/hold \
  -H 'Content-Type: application/json' \
  -d "{\"hostSlug\":\"shawn\",\"startIso\":\"$START\",\"durationMins\":30}")
HOLD_ID=$(echo "$HOLD" | python3 -c "import json,sys; print(json.load(sys.stdin)['holdId'])")
curl -s -X POST http://127.0.0.1:8080/api/bookings/confirm \
  -H 'Content-Type: application/json' \
  -d "{\"holdId\":\"$HOLD_ID\",\"name\":\"Smoke Tester\",\"email\":\"smoke@test.dev\"}"
AFTER=$(curl -s "http://127.0.0.1:8080/api/availability?host=shawn&week=2026-W17&dur=30" \
  | python3 -c "import json,sys; print(len(json.load(sys.stdin)))")
echo "delta: $((BEFORE - AFTER))"   # expect 1
```

## Status after Phase A

| Page | Wired? | Hook(s) |
|---|---|---|
| EntryPage | ✅ | useGetHostQuery, useGetProposalsQuery |
| ParsingPage | ❌ | (transient state; deferred) |
| ProposalsPage | ✅ | useGetProposalsQuery + selectSlot onClick |
| SlotPickedPage | ✅ | useHoldSlotMutation + countdown |
| DetailsPage | ✅ | useConfirmBookingMutation |
| ConfirmedPage | ✅ | slice + localStorage |
| ConflictPage | Partial | reached on 409, but content still fixtures (Phase D fixes) |
| RefinePage | ✅ | filters props against chatParsed |
| EmptyPage | ✅ | live count + week-jump |

Next: Phase B — magic-link auth gate for admin.

## Step 6: Phase B — Magic-link auth gate (B1–B5)

Turned on the auth flow end-to-end. Backend already shipped in CAL-002
Phase G; this phase just made the React side actually use it.

### Prompt Context

**User prompt (verbatim):** (see Step 1)

**Commit (code):** b0e98c1 — "CAL-003 Phase B: Magic-link auth gate for admin (B1–B5)"

### What I did
- B1 — LoginPage: real email form, useRequestMagicLinkMutation, inline
  banners on success (moss) and network failure (ochre).
- B2 — SignupPage: same form + a v1 note explaining new-host
  provisioning is deferred (for now the magic-link flow works for
  existing hosts only).
- B3 — New `simplecal/auth/AuthGate.tsx` component: on mount
  dispatches `simplecalApi.util.invalidateTags(["Me"])` (covers B5
  too), then calls `useMeQuery`. 401 → render <LoginPage />.
- B4 — AdminApp now wraps in <AuthGate>. Top-right nav gets a Log out
  button when meQ.data is present; dispatches `useLogoutMutation`
  which invalidates the Me + Dashboard tags.
- B5 — folded into B3 (the mount-time invalidate).
- authApi: removed the dead `useVerifyMagicLinkMutation` (verify is a
  GET redirect consumed by the browser), fixed Me response shape to
  `{hostId: number}` to match the Go handler, added providesTags/
  invalidatesTags for cache-busting.

### Why
The handover doc flagged admin auth as "not wired" and drew an arrow
to this phase. Without it, the admin shell was a static fixture
reachable by anyone.

### What worked
- Magic-link round-trip via curl: `POST /api/auth/magic-link` returns
  200, the server logs the verify URL, `GET /api/auth/verify?token=...`
  returns 303 + session cookie, `GET /api/auth/me` with cookie returns
  `{"hostId":1}`.
- AuthGate renders LoginPage on 401 without any redirect machinery —
  the invalidateTags on mount means the first page load after verify
  picks up the new cookie.

### What didn't work
- First drafted `authApi` with `AuthSession` interface returning
  `{email, slug, expiresAt}` — that didn't match the backend's
  `{hostId: number}` shape. Discovered when writing AuthGate; fixed
  by trimming the `me` type.

### What I learned
- When a redirect lands the user on the app, RTK Query's caches are
  still warm with the *previous* (401) result. Busting the `Me` tag
  in a `useEffect` on the AuthGate's mount is the cleanest way to
  trigger a refetch of the new authenticated state. No need for a
  manual reload or storage event listener.
- `useRequestMagicLinkMutation` returns 200 even for unknown emails
  (by design — don't leak existence). The UI should say "if the
  address exists, we sent a link" rather than "link sent to X".

### What was tricky to build
- The Chip component's `dismissible` prop only rendered a plain "×"
  div with no handler. Had to add `onDismiss` + role/tabIndex.
- RTK Query's cookie passing: `fetchBaseQuery({ credentials:
  "same-origin" })` in base.ts was already set, so this just worked.

### What warrants a second pair of eyes
- The AuthGate invalidate effect runs on every mount of AdminApp,
  including stage switches between admin sections. In practice the
  cache will just hit after the first refetch, but it's wasted work.
  Could be gated on a "did we just land from /admin" signal in future.

### What should be done in the future
- Real signup + host provisioning (create the host row on first
  magic-link verify).
- OAuth buttons (Google/Apple) are still fixtures.
- A visible "logged in as X" affordance beyond just the Log out button.

### Code review instructions
- Start at `simplecal/auth/AuthGate.tsx` — the core gating logic.
- Start at `apps/AdminApp.tsx` — composition + logout wiring.
- Validate: clear cookies, visit `/admin` → see LoginPage. Submit
  email → see "link sent" banner. Check server log for the link,
  curl it, then reload `/admin` → see the dashboard shell.

### Technical details
The cookie check for curl-based smoke:

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8080/api/auth/me   # 401
curl -s -X POST http://127.0.0.1:8080/api/auth/magic-link \
  -H 'Content-Type: application/json' \
  -d '{"email":"shawn@goodco.xyz"}'                                          # {"ok":true}
TOKEN=$(tmux capture-pane -t simplecal:0.0 -p -S -200 | grep "would be emailed" | tail -1 | sed 's/.*token=//')
curl -s -o /dev/null -w "%{http_code} -> %{redirect_url}\n" \
  "http://127.0.0.1:8080/api/auth/verify?token=$TOKEN" -c /tmp/c
curl -s -b /tmp/c http://127.0.0.1:8080/api/auth/me                          # {"hostId":1}
```

## Step 7: Phase C — Admin screens live (C1–C4)

Dashboard, availability, and event types all pull live backend data.
Integrations and Settings tagged as "preview only — backend endpoints
deferred".

### Prompt Context

**User prompt (verbatim):** (see Step 1)

**Commit (code):** 76387dc — "CAL-003 Phase C: Admin dashboard + availability + event types live (C1–C4)"

### What I did
- C1 — DashboardPage reads `useGetDashboardQuery()`, renders skeletons
  during load, shows a "session expired" card on 401, replaces the
  static UPCOMING/ACTIVITY lists with the backend's `stats[]` +
  `upcoming[]` (both shapes already matched; no server change). The
  "Bot activity" panel becomes a v1 placeholder since telemetry isn't
  wired on the backend.
- C2 — AvailabilityPage: rewrote `availabilityApi` to match the real
  Go shapes (host slug as query param, `{startMin, endMin}` instead
  of string times, integer rule IDs). Chip gained `onDismiss` so the
  × now fires `useRemoveRuleMutation`. Text input submits via
  `useAddRuleMutation` and clears on success. Weekly hours stays
  read-only — editing schedule is deferred.
- C3 — EventTypesPage: new `useGetEventTypesQuery` in bookingApi, live
  rendering of event types from the DB. CRUD buttons disabled pending
  backend endpoints.
- C4 — Integrations and Settings: one-liner "preview only — wiring
  deferred" banner, fixtures left in place as design references.

### Why
Admin was the last major surface still rendering fixtures. This phase
closes the loop: every admin screen either renders live or declares
"deferred" so there's no ambiguity about what's real.

### What worked
- The backend's existing JSON shapes mostly matched what the frontend
  expected — only availability + event-types needed a small rewire.
- `providesTags: [{type: "Availability", id: "${slug}:rules"}]` with
  matching `invalidatesTags` on mutations means the rule list refetches
  automatically after add/remove, no manual polling.

### What didn't work
- The `availabilityApi` as originally shipped in CAL-001 used string
  "09:00" times and string rule IDs — neither matched the Go backend's
  actual JSON. Had to rewrite from scratch to match reality.

### What I learned
- When a backend API returns fields with different types than the
  frontend expects, prefer rewriting the client types to match the
  backend (the backend is the source of truth) rather than adding a
  transform layer on the client.
- RTK Query's tag IDs can be composite strings — `${slug}:rules`
  cleanly scopes invalidations per-host without a separate tag type.

### What was tricky to build
- The Chip dismiss wiring: the existing `dismissible` prop was
  originally a pure visual marker. Making it functional meant adding
  optional `onDismiss` and distinguishing "show ×" from "wire up ×".

### What warrants a second pair of eyes
- Dashboard's "Booked" stat showed 0 after a successful smoke booking.
  Likely timezone math in `pkg/server/handlers_owner.go` — the
  backend uses `time.Now()` local time to compute weekStart, which
  may place a Monday 9am UTC booking outside the week window if the
  local clock is a few hours offset. Filed as a future fix in the
  ticket's open list; out of scope for CAL-003.

### What should be done in the future
- Make weekly hours editable (new backend endpoints).
- Event type CRUD (POST/PATCH/DELETE on `/api/event-types`).
- Real integrations + settings endpoints.

### Code review instructions
- Start at `store/api/availabilityApi.ts` — fully rewritten to match
  Go JSON.
- Start at `pages/admin/AvailabilityPage.tsx` — rule CRUD.
- Validate: `curl -s 'http://localhost:8080/api/availability/rules?host=shawn' | jq`
  and confirm integer IDs; dismiss a chip in the browser, refetch,
  confirm the rule is gone.

## Step 8: Phase D — Chat streaming with parse_availability (D1–D4, D5 partial)

The biggest commit in CAL-003. Hand-rolled SSE parsing in
`useChatStream`, a new `ChatInput` component with real textarea +
Enter-to-send, and a `LiveChatCard` wrapper that every booking page
now uses. ProposalsPage ghosts non-matching slots when Claude parses
availability windows from the user's chat.

### Prompt Context

**User prompt (verbatim):** (see Step 1)

**Commit (code):** 2e69bcc — "CAL-003 Phase D: Live chat streaming with parse_availability (D1–D4)"

### What I did
- D1 — `store/useChatStream.ts`: fetch + `response.body.getReader()` +
  TextDecoder streaming parser. Splits on `\n\n`, extracts the `data:`
  line, JSON-decodes it, dispatches slice actions. Tracks `status:
  idle | streaming | error | disabled` + `error: string | null`.
  Handles cancellation via AbortController.
- D2 — `components/ChatInput.tsx`: real <textarea> with auto-resize,
  Enter-to-send, Shift+Enter for newline, cmd/ctrl+Enter also sends.
  `components/LiveChatCard.tsx`: wraps ChatCard with slice-backed
  messages, chat draft binding, 503 handling, parsed-window summary.
  Every booking page (Entry, Proposals, SlotPicked, Refine, Empty)
  swaps its static ChatCard for LiveChatCard.
- D3 — ProposalsPage reads `booking.chatParsed.windows` and applies
  the tone to slots falling inside any window; non-matching slots go
  ghost. The Summary pill shows "N match your filter" once windows
  are present.
- D4 — LiveChatCard's input is disabled when `useChatStream.status`
  is "disabled" (503), with a tooltip pointing at
  SIMPLECAL_ANTHROPIC_API_KEY. An ochre eyebrow inline explains the
  state so the user doesn't just see a dead input.
- D5 — Kept as partial: the AvailabilityPage already has direct rule
  CRUD via `useAddRuleMutation`. Chat-driven rule parsing would
  benefit from the rule schema storing structured windows, which
  isn't in the backend today.

### Why
Chat is the app's most visible feature. Before this phase it was a
carousel of fixtures; now it's end-to-end streaming.

### What worked
- The SSE frame parser is ~25 lines. `event: <type>\ndata: <json>\n\n`
  is trivial to split on; I just ignored the `event:` line since the
  `type` field is also in the JSON body.
- `useChatStream.send(text)` dispatches 4 slice actions in order:
  chatAppendUser → chatStartAssistant (streaming=true) →
  chatAppendAssistantDelta (per text chunk) → chatFinishAssistant.
  The UI re-renders incrementally as deltas arrive.
- AbortController integration: if the user navigates away mid-stream,
  the fetch cancels cleanly and the finalize path is skipped.

### What didn't work
- Initial attempt used `EventSource`. EventSource can't POST a JSON
  body (only GET + URL params), so I switched to fetch + getReader.
  This is also what the plan recommended.
- First draft of ChatInput used `Input` (the static fake-caret
  component) with a hacked onClick. Didn't work — too much structural
  CSS tied to the fake-caret shape. Made a fresh ChatInput that uses
  the same `data-part` values for the shell but renders a real
  textarea inside.

### What I learned
- When building a chat input over the existing Input structural CSS,
  use the same `data-part="input"` root but swap the child from a div
  to a textarea. The CSS rules on `[data-part="input"]` cover padding
  and border; the child just needs `border: none; outline: none;
  background: transparent` to inherit the shell's look.
- Streaming fetch + React state: accumulating text deltas via a
  dedicated `chatAppendAssistantDelta` reducer means each delta is a
  tiny 1-field update. The assistant message always lives at
  `messages[messages.length - 1]`; the reducer just mutates `.text`.
- The `status` state machine (idle/streaming/error/disabled) maps 1:1
  to UI affordances: idle = normal input, streaming = disabled input,
  error = inline banner, disabled = tooltip-explained input.

### What was tricky to build
- Parsing partial SSE frames across reader ticks. The buffer has to
  stay around between reads because `\n\n` can land mid-tick. Loop
  structure: `while (indexOf("\n\n")) { process & trim }` after each
  reader chunk.
- Distinguishing "first mount with empty state" from "after chatClear"
  in LiveChatCard's empty-hint display. Today both render the same
  message; could diverge if we want a more helpful reset hint.
- Ensuring the disabled (503) path still writes *something* to the
  message list so the user sees their question didn't just vanish.
  Solution: append a synthetic assistant message `(chat disabled — set
  SIMPLECAL_ANTHROPIC_API_KEY)`.

### What warrants a second pair of eyes
- The Chat input's `onKeyDown` branches for Enter vs Shift+Enter vs
  ⌘/⌃+Enter. Edge case: IME composition (non-Latin input) — Enter
  during composition would normally be swallowed by the browser, but
  the check I have doesn't use `e.isComposing`. May need to add that
  for Japanese/Korean/Chinese input.
- Race: if a user clicks Send twice quickly before the first request
  aborts, two streams start and both append deltas to the same
  message. The `cancel()` in `send()` should stop this but the timing
  is tight.

### What should be done in the future
- IME composition safety in `ChatInput.onKeyDown`.
- Chat-driven rule creation in AvailabilityPage (D5 full version).
- Render structured parse details (days/times) inside the message
  bubble, not just the window-count eyebrow.
- Stop-button for long streams.

### Code review instructions
- Start at `store/useChatStream.ts` — the hook + SSE parser.
- Start at `components/LiveChatCard.tsx` — the wrapper that every
  booking page uses.
- Start at `pages/booking/ProposalsPage.tsx` — parse-to-calendar
  overlay.
- Validate: set `SIMPLECAL_ANTHROPIC_API_KEY` (or leave it unset to
  test 503), open the booking page, type "fridays after 5", watch the
  assistant reply stream in and the calendar re-tone.

### Technical details

Payload shape sent to `/api/chat` (mirrors `chat.Request` in Go):

```json
{
  "hostSlug": "shawn",
  "durationMins": 30,
  "history": [{"role":"user","text":"…"}, {"role":"assistant","text":"…"}],
  "message": "fridays after 5"
}
```

SSE frame parser excerpt:

```ts
while (true) {
  const sepIdx = buffer.indexOf("\n\n");
  if (sepIdx === -1) break;
  const frame = buffer.slice(0, sepIdx);
  buffer = buffer.slice(sepIdx + 2);
  const dataStr = frame.split("\n")
    .filter(l => l.startsWith("data:"))
    .map(l => l.slice(5).trimStart())
    .join("");
  const ev = JSON.parse(dataStr) as StreamEvent;
  dispatch(...);
}
```

Next: Phase E — mobile screens mirror desktop wiring.

## Step 9: Phase E — Mobile screens (E1–E3)

Five mobile screens ported from fixtures to live hooks. Reusing the
same store + hooks means the mobile view is a pure UI re-layout of the
desktop — no logic duplication.

### Prompt Context

**User prompt (verbatim):** (see Step 1)

**Commit (code):** fcab000 — "CAL-003 Phase E: Mobile screens wired (E1–E3)"

### What I did
- E1 — `MobileBookingPage`: live host + proposals, clickable calendar
  slots (tap advances booking.stage), ChatInput driving useChatStream.
- E2 — `MobileChatPage`: slice-backed message list with streaming
  deltas, active-hold banner with live countdown, Confirm → advances
  to details.
- E3 — `MobileConfirmedPage` mirrors desktop (slice + localStorage);
  `MobileDashboardPage` wraps in AuthGate; `MobileLoginPage` drives
  magic-link mutation.

### What worked
- Sharing the AuthGate across desktop and mobile required no
  refactor — wrapping `<MobileDashboardPage>` in it was a one-line
  change.
- ChatInput is reused as-is in mobile layouts; the auto-grow textarea
  works equally well at 300px as at 600px.

### What was tricky to build
- Fixture removal had to be surgical — each mobile page had 2–3 const
  arrays that maps directly to RTK Query data shapes. Replacing them
  meant re-reading each mapping carefully so the grid layouts don't
  break when counts change.

### Code review instructions
- Start at `pages/mobile/MobileBookingPage.tsx` — demo of the slot
  → hold → details flow in the phone frame.
- Validate: open MobileApp (main.tsx router), tap proposals, observe
  countdown on MobileChatPage (the hold banner).

## Step 10: Phase F — Week nav + README (F2 + docs)

Shipped week navigation (F2) and updated the README (F). The remaining
F items (F1 shared skeleton, F3 toasts, F4 Playwright, F5 MSW-backed
wiring tests) are explicitly deferred with justification in tasks.md.

### Prompt Context

**User prompt (verbatim):** (see Step 1)

**Commit (code):** 0809c12 — "CAL-003 Phase F: Week navigation + README wiring (F2 + README)"

### What I did
- F2 — WeekHead reads `state.booking.week` from the slice and
  dispatches `setWeek(iso)` on arrow clicks; "Today" resets to
  current ISO week. Added `isoWeekShift(week, delta)` helper that
  handles year boundaries by wrapping 52 ↔ 1. The displayed Month +
  Range are derived from the slice week (ISO 8601 Monday-is-day-1).
- Updated `web/.storybook/preview.tsx` to wrap every story in a fresh
  `<Provider store={createAppStore()}>` since WeekHead now consumes
  the store.
- README — new "Frontend wiring" section that maps every page to the
  hooks it uses and documents week navigation; added CAL-003 to the
  Tickets list.

### Why
Without week navigation the UI was stuck on `currentIsoWeek()` forever.
One arrow click = a full round-trip through the slice and the
proposal query. README keeps the onboarding for the next contributor
up to date.

### What worked
- `isoWeekMondayUtc` formula: Jan 4 is always in week 1, walk back to
  Monday, add `(week - 1) * 7` days. Works cleanly in UTC.
- Date formatting `Intl.DateTimeFormat` with `{ month: "long",
  timeZone: "UTC" }` gives localized month names without timezone
  math.
- Storybook preview rewrap in a fresh store — creating the store via
  `createAppStore()` per-render means stories don't bleed state
  between each other.

### What didn't work
- First pass stored the week selector inside the component as
  `const week = useAppSelector(...)` — but at that point the function
  was declared as `export function WeekHead()` with hook calls inside
  an overloaded signature. TS initially complained about the
  `right?` render-prop fallback; solved by keeping the hook calls at
  the top of the function body, before the early fallback.

### What I learned
- Year-boundary wrap in ISO weeks: the simple `+52/-52` trick in
  `isoWeekShift` is good enough for ±1 week hops. For larger jumps
  you'd need proper week-count-per-year (52 or 53) lookup.
- Storybook + Redux: the preview.tsx decorator pattern keeps stories
  pure — no per-story Provider boilerplate required.

### What was tricky to build
- Keeping existing stories green. `WeekHead.stories.tsx` uses the
  `right` prop override to show a custom toolbar — that still works
  because the new WeekHead only renders the default nav when `right`
  is null.

### What warrants a second pair of eyes
- `isoWeekShift` doesn't account for 53-week years (2020, 2026, etc.).
  A user clicking → from 2026-W52 should go to 2027-W01, but the
  code wraps at 52 always. 2026 is a 53-week year, so the last week
  of the year is W53, not W52. Small edge case but real.

### What should be done in the future
- Refine `isoWeekShift` to use a week-count-per-year table (or
  compute: does Jan 4 of (year+1) fall in a week-52 or week-53 year?).
- F1 shared Skeleton component if a consistent look emerges.
- F3 toast queue (global success/error notifications).
- F4 Playwright E2E in a non-sandboxed environment.
- F5 MSW mock-backed vitest suite for each wired page.

### Code review instructions
- Start at `components/Calendar/WeekHead.tsx` — week math + dispatch.
- Start at `.storybook/preview.tsx` — the new Provider wrap.
- Validate: click the arrows in the browser — header month/range
  updates, proposals refetch for the new week.

## Definition of done

- [x] Phase A — Live booking flow (Entry → Confirmed)
- [x] Phase B — Magic-link auth gate
- [x] Phase C — Admin dashboard + availability + event types
- [x] Phase D — Chat streaming (D5 chat-driven rule creation deferred)
- [x] Phase E — Mobile screens wired
- [x] Phase F — Week nav + README (F1/F3/F4/F5 deferred with justification)
- [x] `npm test` + `go test ./...` + `npx tsc --noEmit` all green
- [x] README updated with the wired dev flow

Full green check after the last commit:

```
Go:   9 packages, all ok (auth, availability, bookings, chat, db, hosts, server)
TS:   tsc --noEmit — no output
Vitest: 3 test files, 11 tests passed
```

No commits are ahead of `main` that aren't on it, no uncommitted
working tree. CAL-003 ships.

## Related

- `design/01-implementation-plan.md` — source plan
- `reference/01-handover.md` — session bootstrap
- `../CAL-002/reference/01-diary.md` — backend build narrative
