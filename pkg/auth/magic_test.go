package auth

import (
	"context"
	"errors"
	"path/filepath"
	"strings"
	"sync"
	"testing"
	"time"

	simpledb "github.com/go-go-golems/simplecal/pkg/db"
)

// captureMailer records the last link handed to Send so the test can play
// the role of the guest clicking it.
type captureMailer struct {
	mu   sync.Mutex
	Last struct{ Email, Link string }
}

func (m *captureMailer) Send(_ context.Context, email, link string) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.Last.Email, m.Last.Link = email, link
	return nil
}

func setup(t *testing.T) (*Service, *captureMailer) {
	t.Helper()
	d, err := simpledb.Open(filepath.Join(t.TempDir(), "auth.db"))
	if err != nil {
		t.Fatalf("Open: %v", err)
	}
	t.Cleanup(func() { _ = d.Close() })
	if err := d.Migrate(context.Background()); err != nil {
		t.Fatalf("Migrate: %v", err)
	}
	m := &captureMailer{}
	return NewService(d.DB, m, "test-secret", "http://127.0.0.1:8080"), m
}

func extractToken(t *testing.T, link string) string {
	t.Helper()
	i := strings.Index(link, "token=")
	if i < 0 {
		t.Fatalf("no token in link: %q", link)
	}
	return link[i+len("token="):]
}

func TestIssueAndVerifyRoundtrip(t *testing.T) {
	svc, m := setup(t)
	ctx := context.Background()

	if err := svc.IssueMagicLink(ctx, "shawn@goodco.xyz"); err != nil {
		t.Fatalf("Issue: %v", err)
	}
	token := extractToken(t, m.Last.Link)
	hostID, sess, err := svc.VerifyMagicLink(ctx, token)
	if err != nil {
		t.Fatalf("Verify: %v", err)
	}
	if hostID == 0 {
		t.Error("zero host id")
	}
	if sess == "" {
		t.Error("empty session id")
	}

	got, err := svc.SessionHost(ctx, svc.SignCookie(sess))
	if err != nil {
		t.Fatalf("SessionHost: %v", err)
	}
	if got != hostID {
		t.Errorf("SessionHost = %d, want %d", got, hostID)
	}
}

func TestVerifyWrongToken(t *testing.T) {
	svc, _ := setup(t)
	_, _, err := svc.VerifyMagicLink(context.Background(), "bogus")
	if !errors.Is(err, ErrTokenUnknown) {
		t.Errorf("err = %v, want ErrTokenUnknown", err)
	}
}

func TestVerifyExpired(t *testing.T) {
	svc, m := setup(t)
	ctx := context.Background()
	if err := svc.IssueMagicLink(ctx, "shawn@goodco.xyz"); err != nil {
		t.Fatal(err)
	}
	svc.WithNow(func() time.Time { return time.Now().Add(TokenTTL + time.Minute) })
	_, _, err := svc.VerifyMagicLink(ctx, extractToken(t, m.Last.Link))
	if !errors.Is(err, ErrTokenExpired) {
		t.Errorf("err = %v, want ErrTokenExpired", err)
	}
}

func TestVerifyConsumed(t *testing.T) {
	svc, m := setup(t)
	ctx := context.Background()
	if err := svc.IssueMagicLink(ctx, "shawn@goodco.xyz"); err != nil {
		t.Fatal(err)
	}
	tok := extractToken(t, m.Last.Link)
	if _, _, err := svc.VerifyMagicLink(ctx, tok); err != nil {
		t.Fatal(err)
	}
	_, _, err := svc.VerifyMagicLink(ctx, tok)
	if !errors.Is(err, ErrTokenConsumed) {
		t.Errorf("err = %v, want ErrTokenConsumed", err)
	}
}

func TestCookieTamperingRejected(t *testing.T) {
	svc, m := setup(t)
	ctx := context.Background()
	if err := svc.IssueMagicLink(ctx, "shawn@goodco.xyz"); err != nil {
		t.Fatal(err)
	}
	_, sess, err := svc.VerifyMagicLink(ctx, extractToken(t, m.Last.Link))
	if err != nil {
		t.Fatal(err)
	}
	good := svc.SignCookie(sess)
	bad := good + "x"
	if _, err := svc.SessionHost(ctx, bad); !errors.Is(err, ErrSessionUnknown) {
		t.Errorf("err = %v, want ErrSessionUnknown", err)
	}
}

func TestIssueUnknownEmail(t *testing.T) {
	svc, m := setup(t)
	ctx := context.Background()
	// Issue for an address we haven't seeded — should still insert the token,
	// because we don't want to leak "user exists" info on Issue.
	if err := svc.IssueMagicLink(ctx, "ghost@nowhere.xyz"); err != nil {
		t.Fatalf("Issue: %v", err)
	}
	// But Verify on that token must fail because no host row exists.
	_, _, err := svc.VerifyMagicLink(ctx, extractToken(t, m.Last.Link))
	if err == nil {
		t.Error("expected error for unknown-email token")
	}
}
