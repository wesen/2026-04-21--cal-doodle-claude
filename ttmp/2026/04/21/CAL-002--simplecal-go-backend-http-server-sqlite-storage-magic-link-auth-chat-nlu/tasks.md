# Tasks

## TODO


- [x] Phase A · go mod init, Makefile, golangci, lefthook, goreleaser, CI workflows
- [x] Phase A · cmd/simplecal/main.go cobra root with serve stub
- [ ] Phase B · pkg/config/backend.go Glazed backend settings section
- [ ] Phase B · pkg/web/embed.go + pkg/server/embed.go SPA fallback
- [ ] Phase B · pkg/server/http.go boot sequence and graceful shutdown
- [ ] Phase B · cmd/simplecal/cmds/serve.go wire config + boot
- [ ] Phase B · GET /api/health endpoint
- [ ] Phase C · pkg/db/db.go Open(dsn) with WAL/FK/busy_timeout
- [ ] Phase C · pkg/db/migrations.go embed + runner
- [ ] Phase C · 0001_init.sql hosts, event_types, weekly_hours, rules, magic_tokens, sessions
- [ ] Phase C · 0002_bookings.sql holds + bookings
- [ ] Phase C · 0003_seed_shawn.sql fixture host + event types
- [ ] Phase D · pkg/hosts models + repo + tests
- [ ] Phase D · GET /api/host/:slug + GET /api/event-types handler
- [ ] Phase E · pkg/availability models + repo
- [ ] Phase E · ComputeProposals service + test
- [ ] Phase E · /api/availability and /api/availability/{hours,rules} handlers
- [ ] Phase F · pkg/bookings models + repo
- [ ] Phase F · Hold + Confirm service with conflict detection + tests
- [ ] Phase F · /api/bookings/{hold,confirm} handlers
- [ ] Phase G · pkg/auth magic-link mint+verify + session cookie
- [ ] Phase G · /api/auth/{magic-link,verify,me,logout} handlers + RequireOwner middleware
- [ ] Phase H · /api/dashboard handler behind RequireOwner
- [ ] Phase I · pkg/chat Anthropic client + parse_availability tool
- [ ] Phase I · POST /api/chat SSE streaming handler
- [ ] Phase J · Remove frontend transformErrorResponse fixtures; real end-to-end smoke
- [ ] Phase J · README quickstart
- [ ] Keep diary up to date after each phase commit
