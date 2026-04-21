# Tasks

## TODO


- [x] Phase A · go mod init, Makefile, golangci, lefthook, goreleaser, CI workflows
- [x] Phase A · cmd/simplecal/main.go cobra root with serve stub
- [x] Phase B · pkg/config/backend.go Glazed backend settings section
- [x] Phase B · pkg/web/embed.go + pkg/server/embed.go SPA fallback
- [x] Phase B · pkg/server/http.go boot sequence and graceful shutdown
- [x] Phase B · cmd/simplecal/cmds/serve.go wire config + boot
- [x] Phase B · GET /api/health endpoint
- [x] Phase C · pkg/db/db.go Open(dsn) with WAL/FK/busy_timeout
- [x] Phase C · pkg/db/migrations.go embed + runner
- [x] Phase C · 0001_init.sql hosts, event_types, weekly_hours, rules, magic_tokens, sessions
- [x] Phase C · 0002_bookings.sql holds + bookings
- [x] Phase C · 0003_seed_shawn.sql fixture host + event types
- [x] Phase D · pkg/hosts models + repo + tests
- [x] Phase D · GET /api/host/:slug + GET /api/event-types handler
- [x] Phase E · pkg/availability models + repo
- [x] Phase E · ComputeProposals service + test
- [x] Phase E · /api/availability and /api/availability/{hours,rules} handlers
- [x] Phase F · pkg/bookings models + repo
- [x] Phase F · Hold + Confirm service with conflict detection + tests
- [x] Phase F · /api/bookings/{hold,confirm} handlers
- [x] Phase G · pkg/auth magic-link mint+verify + session cookie
- [x] Phase G · /api/auth/{magic-link,verify,me,logout} handlers + RequireOwner middleware
- [ ] Phase H · /api/dashboard handler behind RequireOwner
- [ ] Phase I · pkg/chat Anthropic client + parse_availability tool
- [ ] Phase I · POST /api/chat SSE streaming handler
- [ ] Phase J · Remove frontend transformErrorResponse fixtures; real end-to-end smoke
- [ ] Phase J · README quickstart
- [ ] Keep diary up to date after each phase commit
