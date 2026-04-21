package server

import (
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	simpleconfig "github.com/go-go-golems/simplecal/pkg/config"
)

func newTestServer(t *testing.T, cfg *simpleconfig.Settings) *httptest.Server {
	t.Helper()
	handler, err := newMux(ServerOptions{
		Host:            "127.0.0.1",
		Port:            0,
		Version:         "test",
		BackendSettings: cfg,
		StartedAt:       time.Now(),
	})
	if err != nil {
		t.Fatalf("newMux: %v", err)
	}
	srv := httptest.NewServer(handler)
	t.Cleanup(srv.Close)
	return srv
}

func TestHealth(t *testing.T) {
	srv := newTestServer(t, &simpleconfig.Settings{})
	resp, err := http.Get(srv.URL + "/api/health")
	if err != nil {
		t.Fatalf("get /api/health: %v", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		t.Fatalf("status = %d, want 200", resp.StatusCode)
	}
	body, _ := io.ReadAll(resp.Body)
	var payload map[string]any
	if err := json.Unmarshal(body, &payload); err != nil {
		t.Fatalf("unmarshal: %v body=%q", err, body)
	}
	if payload["service"] != "simplecal" {
		t.Errorf("service=%v want simplecal", payload["service"])
	}
	if payload["version"] != "test" {
		t.Errorf("version=%v want test", payload["version"])
	}
}

func TestSPAFallbackWhenNoFrontend(t *testing.T) {
	// With no dev proxy and no embed, SPA handler should return a 503 with
	// a helpful hint.
	srv := newTestServer(t, &simpleconfig.Settings{})
	resp, err := http.Get(srv.URL + "/some/client/route")
	if err != nil {
		t.Fatalf("get: %v", err)
	}
	defer resp.Body.Close()

	// If the embed happens to be populated (common after running `go generate
	// ./pkg/web`), we get 200. Either outcome is "not a 500" — assert that.
	if resp.StatusCode >= 500 && resp.StatusCode != http.StatusServiceUnavailable {
		body, _ := io.ReadAll(resp.Body)
		t.Fatalf("unexpected 5xx: %d body=%q", resp.StatusCode, body)
	}

	if resp.StatusCode == http.StatusServiceUnavailable {
		body, _ := io.ReadAll(resp.Body)
		if !strings.Contains(string(body), "frontend is not embedded") {
			t.Errorf("503 body missing hint: %q", body)
		}
	}
}
