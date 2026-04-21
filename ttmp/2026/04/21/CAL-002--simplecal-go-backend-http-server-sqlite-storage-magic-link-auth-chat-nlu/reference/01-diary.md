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

## Phase B · HTTP server skeleton + SPA embed

**What shipped**

- `pkg/config/backend.go` — Glazed section with 6 fields: `database-url`
  (defaults to `./var/simplecal.db`), `public-base-url`,
  `frontend-dev-proxy-url`, `auto-migrate`, `session-secret`,
  `anthropic-api-key`. Each reads from `SIMPLECAL_*` env vars with
  sensible fallbacks.
- `pkg/web/embed.go` + `pkg/web/generate.go` (build-tag `ignore`) — mirrors
  hair-booking's `pkg/web/public` approach. `go generate ./pkg/web`
  copies `web/dist` → `pkg/web/public` so `//go:embed public` resolves.
  `HasIndex()` lets the server detect whether a built SPA is present.
- `pkg/server/http.go` — `ServerOptions`, `Run(ctx, opts)` that boots
  `http.Server` with 10s read-header, 2m idle, and a graceful 10s
  `Shutdown` on SIGINT/SIGTERM.
- `pkg/server/mux.go` — `http.ServeMux` with `GET /api/health`, JSON
  helper, zerolog access-log middleware.
- `pkg/server/spa.go` — precedence: dev proxy > embedded SPA > 503 hint.
  Embedded SPA serves assets directly; unknown paths fall back to
  `index.html` for client-side routing.
- `cmd/simplecal/cmds/serve.go` — wires the backend section and calls
  `server.Run`. `signal.NotifyContext` for graceful shutdown.
- `pkg/server/http_test.go` — two smoke tests (health JSON shape;
  no-frontend 503 message).

**What I noticed**

- Glazed's `DecodeSectionInto` silently returns zero values for missing
  fields; I'm now checking the fields I care about explicitly.
- My `httputil.NewSingleHostReverseProxy` rewrites Host — matches the
  Vite dev server's expectation. If we switch to a different frontend
  dev server later this may need tweaking.
- `//go:embed public` barks if `pkg/web/public` is empty. Fix:
  `generate.go` writes a `.embed-marker` file so the directory is
  always non-empty. Still need to `go generate ./pkg/web` before
  building, but that's captured in the Makefile `build` target via
  `go generate ./...` (to be added in Phase J).

**Verified**

- `go build ./...` clean
- `go test ./...` → `ok pkg/server  0.004s` (2 tests)
- Boot smoke test: `simplecal serve --listen-port 8099` →
  `GET /api/health` returns `{"service":"simplecal","version":"dev",…}`,
  `GET /` returns the React SPA's index.html (737 bytes),
  `GET /some/client/route` also returns index.html (SPA fallback working),
  Ctrl-C drains gracefully.

**Next**

Phase C: SQLite with embedded migrations. Open with WAL +
`foreign_keys=ON` + `busy_timeout`, embed `.sql` files, run them on
boot when `--auto-migrate=true`.
