// Package auth implements magic-link authentication for simplecal's owners.
//
// Flow:
//   1. POST /api/auth/magic-link {email} — mint a 32-byte random token, hash
//      it (SHA-256), store hash+email+expiry, send the link to the email.
//      Dev mailer logs the URL; prod wires SMTP.
//   2. GET /api/auth/verify?token=… — look up by hash, mark consumed,
//      create a session, set a signed cookie.
//   3. RequireOwner middleware — parses the cookie, looks up session in DB.
package auth

import (
	"context"
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"database/sql"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"fmt"
	"net/http"
	"strings"
	"time"
)

// Sentinel errors.
var (
	ErrTokenUnknown  = errors.New("magic token not found")
	ErrTokenExpired  = errors.New("magic token expired")
	ErrTokenConsumed = errors.New("magic token already used")
	ErrSessionUnknown = errors.New("session not found")
	ErrSessionExpired = errors.New("session expired")
)

// Durations.
const (
	TokenTTL   = 15 * time.Minute
	SessionTTL = 30 * 24 * time.Hour
)

// SessionCookieName is the HTTP cookie that carries the session id.
const SessionCookieName = "simplecal_session"

// Mailer sends magic-link URLs to email addresses.
type Mailer interface {
	Send(ctx context.Context, email, link string) error
}

// Service handles magic-link minting and verification.
type Service struct {
	db           *sql.DB
	mailer       Mailer
	sessionKey   []byte
	publicBase   string
	now          func() time.Time
}

// NewService constructs an auth Service. sessionSecret is used to HMAC-sign
// the cookie value so a stolen session id can't be guessed without tamper
// detection. publicBase is the origin used to build the link sent in email.
func NewService(db *sql.DB, mailer Mailer, sessionSecret, publicBase string) *Service {
	return &Service{
		db:         db,
		mailer:     mailer,
		sessionKey: []byte(sessionSecret),
		publicBase: publicBase,
		now:        time.Now,
	}
}

// WithNow is a test hook to pin the clock.
func (s *Service) WithNow(now func() time.Time) *Service {
	s.now = now
	return s
}

// IssueMagicLink creates a new token for the given email and mails it.
func (s *Service) IssueMagicLink(ctx context.Context, email string) error {
	email = strings.TrimSpace(strings.ToLower(email))
	if email == "" {
		return fmt.Errorf("email required")
	}

	raw := make([]byte, 32)
	if _, err := rand.Read(raw); err != nil {
		return err
	}
	token := base64.RawURLEncoding.EncodeToString(raw)
	hash := hashToken(token)

	if _, err := s.db.ExecContext(ctx, `
		INSERT INTO magic_tokens (token_hash, email, expires_at)
		VALUES (?, ?, ?)
	`, hash, email, s.now().Add(TokenTTL)); err != nil {
		return fmt.Errorf("insert magic token: %w", err)
	}

	link := fmt.Sprintf("%s/api/auth/verify?token=%s", strings.TrimRight(s.publicBase, "/"), token)
	return s.mailer.Send(ctx, email, link)
}

// VerifyMagicLink consumes a token and returns a (hostID, sessionID) pair.
// It assumes the email on the token corresponds to an existing host row.
func (s *Service) VerifyMagicLink(ctx context.Context, token string) (hostID int64, sessionID string, err error) {
	hash := hashToken(token)
	row := s.db.QueryRowContext(ctx, `
		SELECT email, expires_at, consumed_at
		FROM magic_tokens WHERE token_hash = ?
	`, hash)
	var email string
	var expiresAt time.Time
	var consumed sql.NullTime
	if err := row.Scan(&email, &expiresAt, &consumed); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return 0, "", ErrTokenUnknown
		}
		return 0, "", err
	}
	if consumed.Valid {
		return 0, "", ErrTokenConsumed
	}
	if s.now().After(expiresAt) {
		return 0, "", ErrTokenExpired
	}

	// Consume the token (even if the host lookup fails below we don't want
	// the same token reused — it's been seen).
	if _, err := s.db.ExecContext(ctx,
		`UPDATE magic_tokens SET consumed_at = ? WHERE token_hash = ?`,
		s.now(), hash,
	); err != nil {
		return 0, "", err
	}

	if err := s.db.QueryRowContext(ctx,
		`SELECT id FROM hosts WHERE lower(email) = ?`, email,
	).Scan(&hostID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return 0, "", fmt.Errorf("no host with email %s", email)
		}
		return 0, "", err
	}

	sessionID, err = randomSessionID()
	if err != nil {
		return 0, "", err
	}
	if _, err := s.db.ExecContext(ctx, `
		INSERT INTO sessions (id, host_id, expires_at)
		VALUES (?, ?, ?)
	`, sessionID, hostID, s.now().Add(SessionTTL)); err != nil {
		return 0, "", err
	}
	return hostID, sessionID, nil
}

// SessionHost returns the host id associated with a session, validating
// expiry. Used by the RequireOwner middleware.
func (s *Service) SessionHost(ctx context.Context, signedCookie string) (int64, error) {
	id, ok := s.verifyCookie(signedCookie)
	if !ok {
		return 0, ErrSessionUnknown
	}
	row := s.db.QueryRowContext(ctx,
		`SELECT host_id, expires_at FROM sessions WHERE id = ?`, id,
	)
	var hostID int64
	var expires time.Time
	if err := row.Scan(&hostID, &expires); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return 0, ErrSessionUnknown
		}
		return 0, err
	}
	if s.now().After(expires) {
		return 0, ErrSessionExpired
	}
	return hostID, nil
}

// DestroySession removes a session row (logout).
func (s *Service) DestroySession(ctx context.Context, signedCookie string) error {
	id, ok := s.verifyCookie(signedCookie)
	if !ok {
		return nil
	}
	_, err := s.db.ExecContext(ctx, `DELETE FROM sessions WHERE id = ?`, id)
	return err
}

// SignCookie returns the value to put in the session cookie — "id.sig"
// where sig is a base64 HMAC-SHA256 over the id.
func (s *Service) SignCookie(sessionID string) string {
	mac := hmac.New(sha256.New, s.sessionKey)
	mac.Write([]byte(sessionID))
	sig := base64.RawURLEncoding.EncodeToString(mac.Sum(nil))
	return sessionID + "." + sig
}

// verifyCookie checks the signature and returns the raw session id on match.
func (s *Service) verifyCookie(v string) (string, bool) {
	parts := strings.SplitN(v, ".", 2)
	if len(parts) != 2 {
		return "", false
	}
	id, gotSig := parts[0], parts[1]
	mac := hmac.New(sha256.New, s.sessionKey)
	mac.Write([]byte(id))
	wantSig := base64.RawURLEncoding.EncodeToString(mac.Sum(nil))
	if !hmac.Equal([]byte(gotSig), []byte(wantSig)) {
		return "", false
	}
	return id, true
}

// SetCookie writes the signed session cookie on the response.
func (s *Service) SetCookie(w http.ResponseWriter, sessionID string) {
	http.SetCookie(w, &http.Cookie{
		Name:     SessionCookieName,
		Value:    s.SignCookie(sessionID),
		Path:     "/",
		HttpOnly: true,
		Secure:   strings.HasPrefix(s.publicBase, "https://"),
		SameSite: http.SameSiteLaxMode,
		Expires:  s.now().Add(SessionTTL),
	})
}

// ClearCookie expires the session cookie client-side.
func (s *Service) ClearCookie(w http.ResponseWriter) {
	http.SetCookie(w, &http.Cookie{
		Name:     SessionCookieName,
		Value:    "",
		Path:     "/",
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
		MaxAge:   -1,
	})
}

func hashToken(token string) string {
	sum := sha256.Sum256([]byte(token))
	return hex.EncodeToString(sum[:])
}

func randomSessionID() (string, error) {
	buf := make([]byte, 18) // 24 base64 chars
	if _, err := rand.Read(buf); err != nil {
		return "", err
	}
	return base64.RawURLEncoding.EncodeToString(buf), nil
}
