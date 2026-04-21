package cmds

import (
	"context"
	"os/signal"
	"syscall"
	"time"

	"github.com/go-go-golems/glazed/pkg/cli"
	"github.com/go-go-golems/glazed/pkg/cmds"
	"github.com/go-go-golems/glazed/pkg/cmds/fields"
	"github.com/go-go-golems/glazed/pkg/cmds/schema"
	"github.com/go-go-golems/glazed/pkg/cmds/values"
	simpleconfig "github.com/go-go-golems/simplecal/pkg/config"
	simpledb "github.com/go-go-golems/simplecal/pkg/db"
	"github.com/go-go-golems/simplecal/pkg/server"
	pkgerrors "github.com/pkg/errors"
	"github.com/rs/zerolog/log"
)

// ServeCommand exposes `simplecal serve` — boots the HTTP server.
type ServeCommand struct {
	*cmds.CommandDescription
	version string
}

type ServeSettings struct {
	ListenHost string `glazed:"listen-host"`
	ListenPort int    `glazed:"listen-port"`
}

var _ cmds.BareCommand = &ServeCommand{}

func NewServeCommand(version string) (*ServeCommand, error) {
	defaultSection, err := schema.NewSection(
		schema.DefaultSlug,
		"Server Settings",
		schema.WithFields(
			fields.New(
				"listen-host",
				fields.TypeString,
				fields.WithHelp("Host interface to bind"),
				fields.WithDefault("0.0.0.0"),
			),
			fields.New(
				"listen-port",
				fields.TypeInteger,
				fields.WithHelp("Port to listen on"),
				fields.WithDefault(8080),
			),
		),
	)
	if err != nil {
		return nil, pkgerrors.Wrap(err, "failed to create default section")
	}

	backendSection, err := simpleconfig.NewSection()
	if err != nil {
		return nil, pkgerrors.Wrap(err, "failed to create backend section")
	}

	commandSettingsSection, err := cli.NewCommandSettingsSection()
	if err != nil {
		return nil, pkgerrors.Wrap(err, "failed to create command settings section")
	}

	description := cmds.NewCommandDescription(
		"serve",
		cmds.WithShort("Start the simplecal HTTP server"),
		cmds.WithLong(`Start the simplecal HTTP server.

The app serves:
- the embedded React SPA on /, or a proxied Vite dev server when configured
- JSON API endpoints on /api/*
- magic-link auth routes on /api/auth/*

Examples:
  simplecal serve
  simplecal serve --listen-port 8099
  simplecal serve --frontend-dev-proxy-url http://127.0.0.1:5173
`),
		cmds.WithSections(defaultSection, backendSection, commandSettingsSection),
	)

	return &ServeCommand{
		CommandDescription: description,
		version:            version,
	}, nil
}

func (c *ServeCommand) Run(ctx context.Context, parsedValues *values.Values) error {
	settings := &ServeSettings{}
	if err := parsedValues.DecodeSectionInto(schema.DefaultSlug, settings); err != nil {
		return pkgerrors.Wrap(err, "failed to decode serve settings")
	}

	backendSettings, err := simpleconfig.LoadSettingsFromParsedValues(parsedValues)
	if err != nil {
		return err
	}

	ctx, stop := signal.NotifyContext(ctx, syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	db, err := simpledb.Open(backendSettings.DatabaseURL)
	if err != nil {
		return pkgerrors.Wrap(err, "open database")
	}
	defer func() { _ = db.Close() }()

	if backendSettings.AutoMigrate {
		log.Info().Str("dsn", backendSettings.DatabaseURL).Msg("running migrations")
		if err := db.Migrate(ctx); err != nil {
			return pkgerrors.Wrap(err, "migrate")
		}
	}

	return server.Run(ctx, server.ServerOptions{
		Host:            settings.ListenHost,
		Port:            settings.ListenPort,
		Version:         c.version,
		BackendSettings: backendSettings,
		DB:              db,
		StartedAt:       time.Now(),
	})
}
