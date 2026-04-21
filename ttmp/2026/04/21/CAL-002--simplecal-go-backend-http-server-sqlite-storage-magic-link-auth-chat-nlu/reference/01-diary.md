---
Title: Diary — CAL-002 Go backend build
Ticket: CAL-002
DocType: reference
Status: active
Topics:
    - cal
    - backend
    - go
Summary: "Chronological narrative of building simplecal's Go backend, phase by phase."
---

# Diary — CAL-002 Go backend build

## Phase A · Repo plumbing & Go bootstrap (commit pending)

**What shipped**

- `go.mod` — `github.com/go-go-golems/simplecal`, Go 1.25.5, deps pulled by
  `go mod tidy` (glazed, cobra, zerolog, pkg/errors).
- `Makefile` — `test`, `build`, `lint`, `gosec`, `govulncheck`, `fmt`,
  `tidy`, `run`, `run-dev`, `install`, `clean`. Mirrors hair-booking with
  `SIMPLECAL_*` env vars for the dev target.
- `.golangci.yml` — v2 config copied from hair-booking (`errcheck`, `govet`,
  `ineffassign`, `staticcheck`, `unused`, `exhaustive`, `nonamedreturns`,
  `predeclared`, `gofmt`).
- `lefthook.yml` — `pre-commit` (lint + test on *.go globs) and `pre-push`
  (lint + test) hooks, all parallel.
- `.goreleaser.yaml` — linux/darwin × amd64/arm64, CGO=0 (pure-Go SQLite
  later means no cross-compile pain).
- `.github/workflows/{test,lint}.yml` — single-job CI.
- `cmd/simplecal/main.go` — cobra root with glazed logging section.
- `cmd/simplecal/cmds/serve.go` — Glazed `BareCommand` stub that parses
  `--listen-host`, `--listen-port` and logs them; real HTTP boot lands
  next phase.

**What I noticed**

- `go mod tidy` pulled glazed v1.2.3 (newer than hair-booking's v1.0.6);
  shouldn't matter for my usage.
- I kept `CGO_ENABLED=0` in goreleaser because I'm going to use
  `modernc.org/sqlite` which is pure Go. hair-booking uses mattn CGO
  sqlite elsewhere — not copying that choice.
- No docker-compose or keycloak equivalents — simplecal uses magic-link
  auth, so dev ergonomics are simpler.

**Verified**

- `go build ./...` → exit 0
- `go test ./...` → exit 0 (no tests yet)
- `/tmp/simplecal --version` → `simplecal version dev`
- `/tmp/simplecal serve --listen-port 8099` → logs the stub message and
  exits cleanly.

**Next**

Phase B: flesh out the serve command with real HTTP boot, `/api/health`
endpoint, SPA embed with a dev-proxy fallback, and graceful shutdown.
