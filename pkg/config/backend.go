// Package config holds the backend settings schema for simplecal.
package config

import (
	"os"
	"strings"

	"github.com/go-go-golems/glazed/pkg/cmds/fields"
	"github.com/go-go-golems/glazed/pkg/cmds/schema"
	"github.com/go-go-golems/glazed/pkg/cmds/values"
	pkgerrors "github.com/pkg/errors"
)

const (
	// BackendSectionSlug is the slug used for the backend settings section.
	BackendSectionSlug = "backend"

	DefaultDatabaseURL  = "./var/simplecal.db"
	DefaultPublicBaseURL = "http://127.0.0.1:8080"
	DefaultAutoMigrate  = true
)

// Settings captures all backend configuration.
type Settings struct {
	DatabaseURL         string `glazed:"database-url"`
	PublicBaseURL       string `glazed:"public-base-url"`
	FrontendDevProxyURL string `glazed:"frontend-dev-proxy-url"`
	AutoMigrate         bool   `glazed:"auto-migrate"`
	SessionSecret       string `glazed:"session-secret"`
	AnthropicAPIKey     string `glazed:"anthropic-api-key"`
}

// NewSection returns the Glazed section describing backend configuration.
func NewSection() (schema.Section, error) {
	return schema.NewSection(
		BackendSectionSlug,
		"Backend Settings",
		schema.WithFields(
			fields.New(
				"database-url",
				fields.TypeString,
				fields.WithHelp("SQLite DSN (file path or file::memory:?cache=shared)"),
				fields.WithDefault(envOr("SIMPLECAL_DATABASE_URL", DefaultDatabaseURL)),
			),
			fields.New(
				"public-base-url",
				fields.TypeString,
				fields.WithHelp("Base URL used when building absolute links (magic-link emails, etc.)"),
				fields.WithDefault(envOr("SIMPLECAL_PUBLIC_BASE_URL", DefaultPublicBaseURL)),
			),
			fields.New(
				"frontend-dev-proxy-url",
				fields.TypeString,
				fields.WithHelp("If set, proxy non-API requests to this URL (Vite dev server)"),
				fields.WithDefault(envOr("SIMPLECAL_FRONTEND_DEV_PROXY_URL", "")),
			),
			fields.New(
				"auto-migrate",
				fields.TypeBool,
				fields.WithHelp("Run embedded SQL migrations on boot"),
				fields.WithDefault(DefaultAutoMigrate),
			),
			fields.New(
				"session-secret",
				fields.TypeString,
				fields.WithHelp("Secret key used to sign session cookies; required in production"),
				fields.WithDefault(envOr("SIMPLECAL_SESSION_SECRET", "")),
			),
			fields.New(
				"anthropic-api-key",
				fields.TypeString,
				fields.WithHelp("Anthropic API key for /api/chat NLU; /api/chat returns 503 if empty"),
				fields.WithDefault(envOr("SIMPLECAL_ANTHROPIC_API_KEY", os.Getenv("ANTHROPIC_API_KEY"))),
			),
		),
	)
}

// LoadSettingsFromParsedValues decodes a Settings from a parsed values bundle.
func LoadSettingsFromParsedValues(parsed *values.Values) (*Settings, error) {
	s := &Settings{}
	if err := parsed.DecodeSectionInto(BackendSectionSlug, s); err != nil {
		return nil, pkgerrors.Wrap(err, "failed to decode backend settings")
	}
	return s, nil
}

func envOr(key, fallback string) string {
	if v := strings.TrimSpace(os.Getenv(key)); v != "" {
		return v
	}
	return fallback
}
