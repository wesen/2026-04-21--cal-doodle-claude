package main

import (
	"os"

	"github.com/go-go-golems/glazed/pkg/cli"
	"github.com/go-go-golems/glazed/pkg/cmds/logging"
	simplecalcmds "github.com/go-go-golems/simplecal/cmd/simplecal/cmds"
	"github.com/spf13/cobra"
)

var version = "dev"

var rootCmd = &cobra.Command{
	Use:     "simplecal",
	Short:   "simplecal — minimal meeting booker with chat-driven availability",
	Version: version,
	PersistentPreRunE: func(cmd *cobra.Command, args []string) error {
		return logging.InitLoggerFromCobra(cmd)
	},
}

func main() {
	cobra.CheckErr(logging.AddLoggingSectionToRootCommand(rootCmd, "simplecal"))

	serveCmd, err := simplecalcmds.NewServeCommand(version)
	cobra.CheckErr(err)

	cobraServeCmd, err := cli.BuildCobraCommandFromCommand(serveCmd,
		cli.WithParserConfig(cli.CobraParserConfig{
			AppName:         "simplecal",
			MiddlewaresFunc: cli.CobraCommandDefaultMiddlewares,
		}),
	)
	cobra.CheckErr(err)
	rootCmd.AddCommand(cobraServeCmd)

	if err := rootCmd.Execute(); err != nil {
		os.Exit(1)
	}
}
