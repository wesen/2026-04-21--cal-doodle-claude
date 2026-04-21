# Changelog

## 2026-04-21

- Initial workspace created


## 2026-04-21

Phase A complete: live booking flow (Entry → Confirmed). Commits 56412db, de998cd, af24be3, 035893e. End-to-end curl smoke showed 80 → 79 slots after one hold+confirm.


## 2026-04-21

Phase D complete: live chat streaming via useChatStream + LiveChatCard (commit 2e69bcc). SSE parser, 503 handling, parse-to-calendar overlay on ProposalsPage. D5 partial — chat-driven rule creation deferred pending richer rule schema.


## 2026-04-21

CAL-003 shipped. go test ✅ · npm test ✅ · tsc --noEmit ✅. Booking + auth + admin + chat + mobile + week-nav all live against the Go backend.

