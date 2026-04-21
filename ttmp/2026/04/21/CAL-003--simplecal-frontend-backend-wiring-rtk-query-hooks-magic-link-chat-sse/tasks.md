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
- [ ] Phase B1 · LoginPage submit → useRequestMagicLinkMutation; inline 'check server log' confirmation
- [ ] Phase B2 · SignupPage same wiring (v1: no distinction from login)
- [ ] Phase B3 · <AuthGate> component using useMeQuery; wrap AdminApp
- [ ] Phase B4 · TopRail logout button when authenticated; useLogoutMutation + tag invalidation
- [ ] Phase B5 · On /admin mount, invalidate Me tag so post-verify cookie is detected
- [ ] Phase B · Commit: Magic-link auth gate for admin
- [ ] Phase C1 · DashboardPage → useGetDashboardQuery (skeleton while loading)
- [ ] Phase C2 · AvailabilityPage: hours + rules live; chip dismiss = useRemoveRuleMutation; input = useAddRuleMutation
- [ ] Phase C3 · EventTypesPage → new useGetEventTypesQuery hook
- [ ] Phase C4 · IntegrationsPage / SettingsPage: document as 'fixtures, wiring deferred'
- [ ] Phase C · Commit: Admin dashboard + availability live
- [ ] Phase D1 · Build useChatStream hook (fetch + streaming reader, SSE parser)
- [ ] Phase D2 · ChatCard input wired to useChatStream; text deltas append to message list
- [ ] Phase D3 · parse_availability events update calendar overlay (highlight windows)
- [ ] Phase D4 · Handle 503 (no API key): disable input with tooltip, keep chat card readable
- [ ] Phase D5 · AvailabilityPage chat: parse events dispatch useAddRuleMutation with raw text
- [ ] Phase D · Verify SSE through Vite proxy works (may need proxy.changeOrigin tweak)
- [ ] Phase D · Commit: Chat streaming with parse_availability
- [ ] Phase E1 · MobileBookingPage wired like Entry+Proposals combined
- [ ] Phase E2 · MobileChatPage uses useChatStream full-screen
- [ ] Phase E3 · MobileConfirmedPage / MobileDashboardPage / MobileLoginPage mirror desktop hooks
- [ ] Phase E · Commit: Mobile screens wired
- [ ] Phase F1 · Extract <Skeleton> + <ErrorBanner> components for consistent loading states
- [ ] Phase F2 · WeekHead arrow buttons dispatch setWeek; default to current ISO week
- [ ] Phase F3 · Toast component for success/error (booking confirmed, hold expired, net error)
- [ ] Phase F4 · Playwright E2E: unauth booking flow + auth dashboard + second booking visible
- [ ] Phase F5 · vitest coverage for wired pages using MSW
- [ ] Phase F · Update README with the wired dev flow and sample .env
- [ ] Phase F · Commit: Polish + E2E test
- [ ] Keep ticket diary up to date after each phase commit
