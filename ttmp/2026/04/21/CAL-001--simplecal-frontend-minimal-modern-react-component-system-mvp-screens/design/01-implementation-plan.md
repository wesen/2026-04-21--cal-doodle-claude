---
Title: SimpleCal Implementation Plan — Minimal-Modern Component System
Ticket: CAL-001
Status: active
Topics:
    - cal
    - frontend
    - react
    - design-system
    - storybook
    - rtk-query
DocType: plan
Intent: ""
Owners: []
RelatedFiles:
    - Path: design/simple-calendar/project/mm-system.jsx
      Note: upstream design system source
    - Path: web/.storybook/main.ts
      Note: Storybook autodiscovery
    - Path: web/.storybook/preview.tsx
      Note: widget + theme toolbar decorator
    - Path: web/package.json
      Note: pnpm/npm manifest + scripts
    - Path: web/src/main.tsx
      Note: runtime router (booking/admin/auth/mobile) wrapping Redux Provider
    - Path: web/src/simplecal/DesignSystem.stories.tsx
      Note: design-system overview story
    - Path: web/src/simplecal/apps/BookingApp.tsx
      Note: stage switcher for 9 booking screens
    - Path: web/src/simplecal/components/Calendar/Calendar.tsx
      Note: slot-positioning algorithm
    - Path: web/src/simplecal/components/ChatCard.tsx
      Note: signature inset chat panel
    - Path: web/src/simplecal/components/index.ts
      Note: barrel of primitives
    - Path: web/src/simplecal/parts.ts
      Note: registry of data-part values
    - Path: web/src/simplecal/store/api/base.ts
      Note: RTK Query createApi base
    - Path: web/src/simplecal/store/api/bookingApi.ts
      Note: host/availability/hold/confirm endpoints
    - Path: web/src/simplecal/store/bookingSlice.ts
      Note: in-progress draft
    - Path: web/src/simplecal/store/uiSlice.ts
      Note: theme toggle state
    - Path: web/src/simplecal/styles/simplecal.css
      Note: structural CSS scoped to data-widget simplecal
    - Path: web/src/simplecal/styles/theme-default.css
      Note: token source of truth (MMS palette mapped to CSS vars)
    - Path: web/src/simplecal/types.ts
      Note: Tone/ProposalSlot/CalendarDay/ChatMessage types
    - Path: web/tsconfig.json
      Note: strict TS + bundler resolution
    - Path: web/vite.config.ts
      Note: Vite + /api proxy + jsdom test env
ExternalSources: []
Summary: Plan for building a React+Vite+TS web app for simplecal — modular, themeable component library + MVP screens, wired for a future Go backend via RTK Query.
LastUpdated: 0001-01-01T00:00:00Z
WhatFor: ""
WhenToUse: ""
---


# SimpleCal — Implementation Plan

## 1 · What we're building

A minimal Cal.com / Doodle clone: guests book meetings with a host, and a
persistent chat lets them describe availability in plain English
(*"free Fridays after 5, Saturdays before dinner"*) which the assistant parses
into proposal blocks on a calendar grid.

The user has already iterated through wireframes → hi-fi exploration → a
design system. The chosen direction is **Direction 04 · Minimal-Modern,
Variant A · Inset Card**: 1-bit restraint, Fraunces display + Helvetica body +
JetBrains Mono eyebrows, warm off-whites, hairline borders, soft shadows. Four
muted accent hues (`coral`, `slate`, `moss`, `ochre`) used only in text and
selection states — never as chrome.

The design bundle in `design/simple-calendar/project/` ships the full system
as runnable JSX prototypes:

- `mm-system.jsx` — tokens + 20 primitives (the authoritative source of truth)
- `mm-screens-desktop.jsx` — 17 desktop screens
- `mm-screens-mobile.jsx` — 5 mobile screens (380×720 phone frame)

Our job: port these prototypes to a production React app with idiomatic
theming, Storybook, and a shape that fits a future Go backend.

## 2 · Target stack & shape

Mirrors the `~/code/wesen/hair-booking/web/` pattern so the Go backend we add
later can reuse the same build/embed discipline.

```
/
├── cmd/simplecal/                  # (LATER) Go binary entrypoint
├── pkg/                            # (LATER) Go packages
│   ├── server/ appointments/ auth/ …
└── web/
    ├── package.json
    ├── vite.config.ts              # with /api proxy to :8080
    ├── tsconfig.json
    ├── index.html
    └── src/
        ├── main.tsx                # runtime router: booking | stylist (host) | login
        ├── test/setup.ts
        └── simplecal/
            ├── index.ts
            ├── types.ts
            ├── parts.ts            # string registry for data-part values
            ├── styles/
            │   ├── simplecal.css   # structural/layout CSS (scoped by data-widget)
            │   ├── theme-default.css  # minimal-modern tokens
            │   └── theme-warm.css  # alt accent palette (warm)
            ├── components/         # low-level primitives
            │   ├── Button.tsx + .stories.tsx
            │   ├── Eyebrow.tsx
            │   ├── Token.tsx
            │   ├── Input.tsx
            │   ├── Field.tsx
            │   ├── Duration.tsx
            │   ├── Chip.tsx
            │   ├── Message.tsx
            │   ├── Mark.tsx              (wordmark)
            │   ├── Card.tsx              (inset card wrapper)
            │   ├── SectionHead.tsx
            │   ├── TopRail.tsx
            │   ├── SideNav.tsx
            │   ├── Calendar/
            │   │   ├── Calendar.tsx      (grid, slots, hours, days)
            │   │   ├── WeekHead.tsx
            │   │   ├── SlotBlock.tsx
            │   │   └── types.ts
            │   ├── ChatCard.tsx          (the signature inset chat card)
            │   ├── FooterStrip.tsx       (ticket-stub confirm)
            │   ├── Host.tsx              (avatar + name + duration)
            │   ├── CenterCard.tsx        (auth/confirmed shell)
            │   └── mobile/
            │       ├── Phone.tsx         (phone frame)
            │       ├── MobileBar.tsx
            │       └── BottomNav.tsx
            ├── pages/              # composed screens (1 per wireframe)
            │   ├── booking/
            │   │   ├── EntryPage.tsx
            │   │   ├── ParsingPage.tsx
            │   │   ├── ProposalsPage.tsx
            │   │   ├── SlotPickedPage.tsx
            │   │   ├── DetailsPage.tsx
            │   │   ├── ConflictPage.tsx
            │   │   ├── RefinePage.tsx
            │   │   ├── ConfirmedPage.tsx
            │   │   └── EmptyPage.tsx
            │   ├── auth/
            │   │   ├── SignupPage.tsx
            │   │   ├── LoginPage.tsx
            │   │   └── OnboardingPage.tsx
            │   ├── admin/
            │   │   ├── DashboardPage.tsx
            │   │   ├── EventTypesPage.tsx
            │   │   ├── AvailabilityPage.tsx
            │   │   ├── IntegrationsPage.tsx
            │   │   └── SettingsPage.tsx
            │   └── mobile/
            │       ├── MobileBookingPage.tsx
            │       ├── MobileChatPage.tsx
            │       ├── MobileConfirmedPage.tsx
            │       ├── MobileDashboardPage.tsx
            │       └── MobileLoginPage.tsx
            ├── apps/               # top-level app shells
            │   ├── BookingApp.tsx
            │   ├── AdminApp.tsx
            │   └── AuthApp.tsx
            ├── data/               # mock sample data (mirrors backend types)
            │   ├── fixtures.ts
            │   └── proposals.ts
            └── store/              # Redux Toolkit + RTK Query
                ├── index.ts        # createAppStore / createRuntimeStore
                ├── api/
                │   ├── base.ts     # createApi + fetchBaseQuery('/api')
                │   ├── bookingApi.ts      (proposals, holds, confirm, cancel)
                │   ├── availabilityApi.ts (hours, rules)
                │   ├── authApi.ts         (magic-link)
                │   ├── dashboardApi.ts    (upcoming, stats)
                │   └── index.ts
                ├── bookingSlice.ts        (chat draft, selected slot, hold timer)
                ├── authSlice.ts
                └── uiSlice.ts             (theme, overlay toggles)
```

### Styling discipline (react-modular-themable-storybook)

- Components emit **no inline styles** and **no CSS-in-JS**. Each rendered
  element carries a `data-part="<name>"` attribute matching a value in
  `parts.ts`. All visuals live in `styles/simplecal.css`, scoped to
  `:where([data-widget="simplecal"])`.
- **Tokens go in `theme-default.css`** — every color/font/radius/shadow is a
  CSS custom property. Swap themes by swapping the token file.
- `simplecal.css` references only tokens (`var(--color-ink)`), never hex.
- **Storybook stories** ship alongside every component, with Default +
  themed + edge-case variants.

### Why this shape fits a Go backend later

The hair-booking repo proves the pattern: frontend lives under `web/`,
backend under `pkg/` + `cmd/<bin>/`. Vite dev server runs on 5173, Go on 8080,
with `/api`, `/auth` proxied through the Vite config for hot reload. At
build time `go:embed web/dist` produces a single-binary ship artifact.

## 3 · Token → CSS variable mapping

Source of truth is `mm-system.jsx` · `MMS`. Mapped into `theme-default.css`:

| JSX token          | CSS custom property         | Value                          |
| ------------------ | --------------------------- | ------------------------------ |
| `MMS.ink`          | `--color-ink`               | `#17171a`                      |
| `MMS.ink2`         | `--color-ink-2`             | `#3f3f44`                      |
| `MMS.ink3`         | `--color-ink-3`             | `#76767c`                      |
| `MMS.ink4`         | `--color-ink-4`             | `#a6a6ac`                      |
| `MMS.line`         | `--color-line`              | `#e7e5e0`                      |
| `MMS.line2`        | `--color-line-2`            | `#efede8`                      |
| `MMS.paper`        | `--color-paper`             | `#f6f4ee`                      |
| `MMS.card`         | `--color-card`              | `#fbfaf6`                      |
| `MMS.coral`        | `--color-coral`             | `oklch(0.55 0.09 27)`          |
| `MMS.slate`        | `--color-slate`             | `oklch(0.55 0.09 245)`         |
| `MMS.moss`         | `--color-moss`              | `oklch(0.55 0.09 155)`         |
| `MMS.ochre`        | `--color-ochre`             | `oklch(0.58 0.08 70)`          |
| `MMS.display`      | `--font-display`            | `"Fraunces", Georgia, serif`   |
| `MMS.sans`         | `--font-sans`               | `Helvetica, …`                 |
| `MMS.mono`         | `--font-mono`               | `"JetBrains Mono", …`          |
| `MMS.cardShadow`   | `--shadow-card`             | `0 1px 0 …, 0 12px 28px -20px` |
| `MMS.softShadow`   | `--shadow-soft`             | `0 1px 0 rgba(23,23,26,0.03)`  |

Accent usage is semantic — never apply to chrome. Encoded as `data-tone`
attributes (`data-tone="coral"` → `color: var(--tone-coral); border-bottom:
1px solid var(--tone-coral)`).

## 4 · Build order (phased)

### Phase A — Scaffold & shell (~1-2h)

1. Create `web/` with Vite + React 19 + TS.
2. Install: `@reduxjs/toolkit`, `react-redux`, `@storybook/react-vite`,
   `@testing-library/react`, `vitest`, `jsdom`.
3. Write `vite.config.ts` with `/api` proxy (for the future Go backend),
   jsdom test env.
4. Write `tsconfig.json` (strict, ES2020, react-jsx).
5. Write `index.html` loading fonts (Fraunces / JetBrains Mono) and the
   single `<div id="root">`.
6. Write `main.tsx` that picks app from path (`/` → BookingApp, `/admin` →
   AdminApp, `/login` → AuthApp).
7. Write `styles/theme-default.css` with the full token block and
   `styles/simplecal.css` with the reset + root `data-widget="simplecal"`
   rules.
8. `parts.ts` with every part name from the design.

### Phase B — Primitives library (~3-4h)

In dependency order, each with a `.stories.tsx`:

1. `Eyebrow`, `Mark`, `Token`, `Chip`
2. `Button` (primary / ghost / destructive / sizes / full)
3. `Input` with caret animation, `Field` (labelled), `Duration` segmented
4. `Message` (user/bot with eyebrow + time + body)
5. `Card`, `CenterCard`, `SectionHead`
6. `Host`, `TopRail`, `SideNav`, `FooterStrip`
7. `ChatCard` (signature inset — host / divider / messages / input / footer)
8. `Calendar` (grid: header, hour gutter, day columns, slot positioning,
   dim state, today marker), plus `WeekHead`
9. Mobile: `Phone`, `MobileBar`, `BottomNav`

All inline styles from `mm-system.jsx` get reframed as structural CSS
against `data-part` + `data-tone` + `data-variant` attributes.

### Phase C — Screens (~4-5h)

Port 22 screens from the JSX prototypes, one file each, composing only
primitives. No new styling should be needed — if a screen needs a new
class, first check if it belongs in a primitive.

### Phase D — Redux & fake API wiring (~2h)

1. `store/api/base.ts` — RTK Query `createApi` with `fetchBaseQuery({ baseUrl:
   '/api' })`, `tagTypes: ['Proposals', 'Bookings', 'Availability', 'Dashboard']`.
2. Per-domain API slices with placeholder endpoints returning mocked data
   via `transformResponse` from `data/fixtures.ts` for now — swap in real
   fetches once the Go backend is in place. (MSW or an env-gated mock
   adapter is fine.)
3. `bookingSlice` for in-progress chat draft, hold timer, selected slot.
4. `main.tsx` wraps everything in `<Provider store={runtimeStore}>`.

### Phase E — Storybook + polish

- `storybook-static` build target.
- Stories: every primitive, plus one "Screens" story per page for visual
  regression. Theme toggle (default vs warm).
- `npm run typecheck` clean; `vitest` smoke-tests on a handful of primitives
  (`Calendar` slot positioning is the main math-y thing worth testing).

## 5 · Go backend later

Mirror hair-booking exactly: `cmd/simplecal/main.go` bootstraps
`pkg/server`, which mounts:

- `GET  /api/host/:slug` — host profile
- `GET  /api/availability?host=slug&week=2026-W17` — proposal slots
- `POST /api/bookings/hold` — acquires a 10-min hold
- `POST /api/bookings/confirm` — finalises
- `POST /api/chat` — streams assistant replies + parsed tokens

Embed `web/dist` with `//go:embed`. Vite proxy already routes `/api` → 8080
in dev.

Chat/NLU lives server-side (Go calls Claude API). The client's job is just
rendering streamed tokens into `<Token tone="slate">` chips on messages and
turning parsed windows into calendar slots.

## 6 · Risks & open questions

- **Calendar slot math**: the JSX does `left = gutter + day*colW + 8` style
  absolute positioning. Keep that algorithm — trying to do it in CSS grid
  will lose the 30-min overlap + dashed-ghost layering behavior.
- **oklch fallback**: we're on current evergreens; not worrying about oklch
  polyfills. Document in README.
- **Theme toggle mechanism**: `<body data-theme="warm">` plus a CSS file
  with overrides. Keep the `data-widget="simplecal"` scope so multiple
  themes can live in the same page (Storybook).
- **Font loading FOUC**: `font-display: swap` in the `@import`; design
  gracefully degrades to Georgia / Helvetica / Menlo.

## 7 · Definition of done

- All 22 screens render pixel-close to the JSX prototypes.
- `npm run dev`, `npm run build`, `npm run typecheck`, `npm run test`,
  `npm run storybook` all succeed.
- Storybook has at least one story per primitive; screens each have a story.
- Single `data-widget` scope means the CSS doesn't leak if embedded elsewhere.
- Theme switch works (default → warm variant).
- Ready to drop a Go backend under `cmd/` + `pkg/` with zero frontend churn.
