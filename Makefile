.PHONY: help test build lint lintmax gosec govulncheck run run-dev tidy fmt install clean

BINARY ?= simplecal
VERSION ?= dev
APP_PORT ?= 8080
FRONTEND_DEV_PROXY_URL ?= http://127.0.0.1:5173
DATABASE_URL ?= ./var/simplecal.db
SESSION_SECRET ?= local-session-secret

help:
	@echo "Targets:"
	@echo "  build         - go build ./..."
	@echo "  test          - go test ./..."
	@echo "  lint          - golangci-lint"
	@echo "  gosec         - gosec security scan"
	@echo "  govulncheck   - govulncheck vulnerability scan"
	@echo "  fmt           - gofmt -w ."
	@echo "  tidy          - go mod tidy"
	@echo "  run           - run ./cmd/$(BINARY) serve"
	@echo "  run-dev       - run with Vite dev proxy (port 5173)"
	@echo "  install       - install to GOPATH/bin"

test:
	GOWORK=off go test ./...

build:
	GOWORK=off go build -ldflags "-X main.version=$(VERSION)" ./...

lint:
	GOWORK=off golangci-lint run -v

lintmax:
	GOWORK=off golangci-lint run -v --max-same-issues=100

gosec:
	GOWORK=off go install github.com/securego/gosec/v2/cmd/gosec@latest
	gosec -exclude-generated -exclude=G101,G304,G301,G306 ./...

govulncheck:
	GOWORK=off go install golang.org/x/vuln/cmd/govulncheck@latest
	govulncheck ./...

fmt:
	gofmt -s -w .

tidy:
	GOWORK=off go mod tidy

run:
	SIMPLECAL_DATABASE_URL=$(DATABASE_URL) \
	SIMPLECAL_SESSION_SECRET=$(SESSION_SECRET) \
	GOWORK=off go run ./cmd/$(BINARY) serve --listen-host 0.0.0.0 --listen-port $(APP_PORT)

run-dev:
	SIMPLECAL_DATABASE_URL=$(DATABASE_URL) \
	SIMPLECAL_SESSION_SECRET=$(SESSION_SECRET) \
	SIMPLECAL_FRONTEND_DEV_PROXY_URL=$(FRONTEND_DEV_PROXY_URL) \
	GOWORK=off go run ./cmd/$(BINARY) serve --listen-host 0.0.0.0 --listen-port $(APP_PORT)

install:
	GOWORK=off go install -ldflags "-X main.version=$(VERSION)" ./cmd/$(BINARY)

clean:
	rm -rf dist/ var/ coverage.out
