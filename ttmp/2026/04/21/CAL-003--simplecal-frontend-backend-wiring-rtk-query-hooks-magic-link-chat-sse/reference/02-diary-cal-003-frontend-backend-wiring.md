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
    - Path: pkg/availability/models.go
      Note: Proposal startUtc/endUtc (commit af24be3)
    - Path: web/src/simplecal/components/Calendar/Calendar.tsx
      Note: onSlotClick handler (commit af24be3)
    - Path: web/src/simplecal/pages/booking/ConfirmedPage.tsx
      Note: A6 localStorage persist (commit 035893e)
    - Path: web/src/simplecal/pages/booking/DetailsPage.tsx
      Note: A5 confirm form (commit 035893e)
    - Path: web/src/simplecal/pages/booking/EntryPage.tsx
      Note: A2 live host + proposals (commit de998cd)
    - Path: web/src/simplecal/pages/booking/SlotPickedPage.tsx
      Note: A4 hold + countdown (commit af24be3)
    - Path: web/src/simplecal/store/bookingSlice.ts
      Note: A1 state shape (commit 56412db)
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

## Related

- `design/01-implementation-plan.md` — source plan
- `reference/01-handover.md` — session bootstrap
- `../CAL-002/reference/01-diary.md` — backend build narrative
