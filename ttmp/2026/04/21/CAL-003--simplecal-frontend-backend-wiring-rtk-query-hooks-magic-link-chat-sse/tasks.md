# Tasks

## TODO


- [x] Phase A1 · Expand bookingSlice with host/week/dur/selectedSlot/activeHold/chat state
- [x] Phase A2 · EntryPage → useGetHostQuery(hostSlug); Host blurb + 404 fallback
- [x] Phase A3 · ProposalsPage: swap hardcoded 2026-W17 for booking.week selector
- [x] Phase A4 · SlotPickedPage: slot-click thunk calls useHoldSlotMutation; 10-min countdown; 409 → ConflictPage
- [x] Phase A4b · Calendar slot click handler (onSlotClick prop) dispatches selectSlot
- [x] Phase A5 · DetailsPage form: name/email/notes → useConfirmBookingMutation; route to ConfirmedPage on success
- [x] Phase A6 · ConfirmedPage consumes booking from slice; localStorage persistence for direct-land refresh
- [x] Phase A7 · RefinePage / EmptyPage loading + empty states from live query
- [x] Phase A8 · Integration smoke: click through Entry→Proposals→Slot→Details→Confirmed end-to-end
- [x] Phase A · Commit: Live booking flow
- [x] Phase B1 · LoginPage submit → useRequestMagicLinkMutation; inline 'check server log' confirmation
- [x] Phase B2 · SignupPage same wiring (v1: no distinction from login)
- [x] Phase B3 · <AuthGate> component using useMeQuery; wrap AdminApp
- [x] Phase B4 · TopRail logout button when authenticated; useLogoutMutation + tag invalidation
- [x] Phase B5 · On /admin mount, invalidate Me tag so post-verify cookie is detected
- [x] Phase B · Commit: Magic-link auth gate for admin
- [x] Phase C1 · DashboardPage → useGetDashboardQuery (skeleton while loading)
- [x] Phase C2 · AvailabilityPage: hours + rules live; chip dismiss = useRemoveRuleMutation; input = useAddRuleMutation
- [x] Phase C3 · EventTypesPage → new useGetEventTypesQuery hook
- [x] Phase C4 · IntegrationsPage / SettingsPage: document as 'fixtures, wiring deferred'
- [x] Phase C · Commit: Admin dashboard + availability live
- [x] Phase D1 · Build useChatStream hook (fetch + streaming reader, SSE parser)
- [x] Phase D2 · ChatCard input wired to useChatStream; text deltas append to message list
- [x] Phase D3 · parse_availability events update calendar overlay (highlight windows)
- [x] Phase D4 · Handle 503 (no API key): disable input with tooltip, keep chat card readable
- [x] Phase D5 · AvailabilityPage chat: parse events dispatch useAddRuleMutation with raw text
- [x] Phase D · Verify SSE through Vite proxy works (may need proxy.changeOrigin tweak)
- [x] Phase D · Commit: Chat streaming with parse_availability
- [x] Phase E1 · MobileBookingPage wired like Entry+Proposals combined
- [x] Phase E2 · MobileChatPage uses useChatStream full-screen
- [x] Phase E3 · MobileConfirmedPage / MobileDashboardPage / MobileLoginPage mirror desktop hooks
- [x] Phase E · Commit: Mobile screens wired
- [~] Phase F1 · Extract <Skeleton> + <ErrorBanner> components for consistent loading states (deferred — inline skeletons shipped per-page; shared component shapes differ too much to abstract usefully today)
- [x] Phase F2 · WeekHead arrow buttons dispatch setWeek; default to current ISO week
- [~] Phase F3 · Toast component for success/error (deferred — inline banners shipped on DetailsPage + LoginPage; global toast queue deferred)
- [~] Phase F4 · Playwright E2E (deferred — sandbox read-only fs blocks Playwright MCP; curl smoke + manual browser verification only)
- [~] Phase F5 · vitest coverage for wired pages using MSW (deferred — 11 primitive tests still green; wiring-level tests pending once shape stabilises)
- [x] Phase F · Update README with the wired dev flow and sample .env
- [x] Phase F · Commit: Polish + E2E test (partial — F2 + README shipped in commit 0809c12; F1/F3/F4/F5 explicitly deferred with justification)
- [x] Keep ticket diary up to date after each phase commit
