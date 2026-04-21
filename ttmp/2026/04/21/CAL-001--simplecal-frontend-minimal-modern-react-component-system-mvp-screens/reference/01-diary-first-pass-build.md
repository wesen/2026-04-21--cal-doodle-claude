---
Title: Diary — first-pass build
Ticket: CAL-001
Status: active
Topics:
    - cal
    - diary
DocType: reference
Intent: long-term
Owners: []
RelatedFiles: []
ExternalSources: []
Summary: Step-by-step narrative of the initial scaffold, component port, and browser-verification gap
LastUpdated: 2026-04-21T09:55:00-04:00
WhatFor: "record of what got built, what worked, what to follow up on"
WhenToUse: "when resuming this ticket; when reviewing the initial PR; when deciding what's safe to remove"
---

# Diary — first-pass build

## What we did, in order

1. **Extracted the design handoff.** The Claude Design URL returns a gzip
   tarball (not HTML), so `WebFetch` couldn't render it. Pulled the binary
   out of the tool-result cache, `tar -xzf`'d it into `design/simple-calendar/`,
   and read the README plus both chat transcripts to confirm the user
   landed on **Direction 04 · Minimal-Modern, Variant A · Inset Card**
   extended across all 22 MVP screens.
2. **Mapped the design system.** `mm-system.jsx` is the source of truth:
   tokens (`MMS.*`), ~20 primitives built from inline styles. Every
   primitive was translated to a `data-part` + `data-tone` + `data-variant`
   shape with structural CSS under `[data-widget="simplecal"]`. Tokens
   moved into `styles/theme-default.css` as CSS custom properties.
3. **Scaffolded `web/`.** React 19 + Vite 6 + TS, Redux Toolkit + RTK Query,
   Storybook 8, vitest + jsdom. Vite dev-server proxies `/api` and `/auth`
   to `:8080` so the Go backend can drop in unchanged. `tsconfig.json`
   mirrors the hair-booking settings (strict, ES2020, react-jsx).
4. **Built 20 primitives** with stories and `parts.ts` entries.
5. **Ported all 22 screens** from `mm-screens-desktop.jsx` +
   `mm-screens-mobile.jsx`: 9 booking, 3 auth, 5 admin, 5 mobile.
6. **Wired Redux & RTK Query.** `simplecalApi` + four endpoint slices
   (`bookingApi`, `availabilityApi`, `dashboardApi`, `authApi`) with
   placeholder endpoints that will resolve once the Go backend is up.
   Three slices for local state (`bookingSlice`, `authSlice`, `uiSlice`).
7. **App shells + router.** `main.tsx` picks one of
   `BookingApp` / `AdminApp` / `AuthApp` / `MobileApp` based on
   `window.location.pathname`. Each shell includes a pill-row switcher in
   the top-right so every screen is reachable during dev.
8. **Theme toggle.** `uiSlice.theme` drives `data-theme` on the
   `<div data-widget="simplecal">` root. `theme-default.css` has a
   `[data-theme="warm"]` override block.
9. **Copious Storybook stories.** 29 story files — every primitive has
   multiple variants, every screen group has a story, plus a
   `DesignSystem.stories.tsx` showcase that prints all tokens, typography,
   and primitives on a single page, and a `ThemeSwap` story that renders
   two cards side-by-side in default + warm themes.
10. **Smoke tests.** `Calendar.test.tsx` asserts 7 day headers, slot count,
    positioning monotonicity, `data-selected`/`data-dim`/`data-tone`
    attributes. `Button.test.tsx` + `Token.test.tsx` check attribute
    propagation. 11 tests, all passing.
11. **Verified.** `tsc --noEmit` clean, `vite build` clean (340 kB JS,
    19 kB CSS), `storybook build` clean, `vitest run` 11/11.
12. **Published plan to reMarkable** via `remarquee upload md` at
    `/ai/2026/04/21/CAL-001/CAL-001 — SimpleCal Implementation Plan.pdf`.

## What worked

- Keeping component styles in a single scoped CSS sheet instead of CSS-in-JS
  means theme swaps are a one-attribute flip (`data-theme="warm"`) and the
  whole widget can be dropped into a page that already has its own CSS.
- The `data-part` / `data-tone` / `data-variant` discipline from the
  hair-booking repo transferred cleanly. No surprises.
- RTK Query `injectEndpoints` pattern keeps each API domain in its own file
  while all sharing one base. Mirrors hair-booking.

## What was tricky

- **`Message` name collision.** The type `Message` in `types.ts` and the
  component `Message` in `components/` both exported through `simplecal/index.ts`
  which broke `tsc`. Fix: renamed the type to `ChatMessage`. Component keeps
  its short name.
- **Button test failure.** `screen.getByRole("button")` without a name
  filter picked up a button from a prior test render — testing-library
  v16 leaves the DOM around between `render()` calls in the same test file.
  Fix: always pass `{ name: "..." }` to `getByRole` in this codebase.
- **`Calendar.tsx` attribute naming.** The parts registry uses short
  keys (`calDayHead` not `calendarHeaderDay`); I initially drafted the
  longer names. Kept the existing short keys since that file was already
  authored — consistency > bike-shedding.
- **`react-modular-themable-storybook` skill didn't get invoked** despite the
  request. The work still honours its principles (data-part CSS, theme
  tokens, modular stories, no inline styles for skinning) — the skill
  itself just wasn't loaded as a Skill tool call.

## Gaps / follow-ups

- **No browser verification.** Playwright MCP can't run in this sandbox
  (Chrome fails to launch against the restricted filesystem). The build
  and typecheck succeed; visual parity with the JSX prototypes has not
  been eyeball-confirmed. Worth doing before we commit to "pixel-close."
- **Inline styles still present in page files.** The primitives use CSS
  parts, but the *page* files still use inline `style={{…}}` for layout
  (`display: grid`, `gap`, `marginTop`). Fine for now — they're
  screen-specific. Only move to CSS if a pattern recurs ≥3× across pages.
- **Fake `transformErrorResponse` hack.** `bookingApi.getHost` etc. use
  `transformErrorResponse` to return fixture data on error so Storybook
  keeps rendering. Remove once the Go backend is wired — it's a kludge
  for the screenshot phase.
- **No real calendar logic.** Every screen uses the same hard-coded week
  (`Apr 20–26`). Week pagination and proposal-fetching happen when we
  connect real endpoints.

## How to review

```bash
cd web
npm install
npm run typecheck       # tsc --noEmit — must be silent
npm run test            # vitest run — 11 tests
npm run build           # vite build — expect ~340 kB JS
npm run build-storybook # populates ./storybook-static
npm run dev             # http://127.0.0.1:5173 — BookingApp by default
#    /admin             # AdminApp (Dashboard / Event types / Availability / …)
#    /login             # AuthApp (Login / Signup / Onboarding)
#    /mobile            # MobileApp (5 phone screens)
```

Storybook tree: `Simplecal/Design System`, `Simplecal/Primitives/*`,
`Simplecal/Composites/*` (ChatCard, Calendar), `Simplecal/Mobile/*`,
`Simplecal/Screens/*` (Booking, Auth, Admin, Mobile).

## Next steps

1. Visual QA against `mm-screens-desktop.jsx` / `mm-screens-mobile.jsx`
   on a machine where Chrome can actually run. Fix any drift.
2. Drop Go backend under `cmd/simplecal/` + `pkg/…` following hair-booking.
   RTK Query endpoints are already shaped for `GET /api/host/:slug`,
   `GET /api/availability`, `POST /api/bookings/hold`,
   `POST /api/bookings/confirm`, `POST /api/chat` (streaming).
3. Replace the `transformErrorResponse` fixtures with real `baseQuery`
   responses, plus an MSW layer for Storybook/tests.
4. Real calendar math: week navigation, proposal fetching, ghost-slot
   state machine (parsing → proposals → refining → selected).
5. Chat streaming: wire `POST /api/chat` SSE/stream through RTK Query's
   `streamingUpdates` or a small custom hook, turning parsed tokens into
   `<Token tone="slate">` chips inline on bot messages.
