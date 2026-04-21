package auth

import (
	"context"

	"github.com/rs/zerolog/log"
)

// LogMailer logs magic-link URLs to the configured zerolog writer.
// Use in dev so engineers can click the link from the server log.
type LogMailer struct{}

// NewLogMailer returns the dev mailer.
func NewLogMailer() *LogMailer { return &LogMailer{} }

// Send satisfies the Mailer interface.
func (LogMailer) Send(_ context.Context, email, link string) error {
	log.Info().Str("email", email).Str("link", link).Msg("[dev] magic-link would be emailed")
	return nil
}
