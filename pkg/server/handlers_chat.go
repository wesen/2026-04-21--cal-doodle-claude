package server

import (
	"errors"
	"net/http"

	"github.com/go-go-golems/simplecal/pkg/chat"
	"github.com/rs/zerolog/log"
)

// registerChatRoute mounts POST /api/chat. If the Anthropic API key is
// unset, the handler returns 503 — chat is optional in dev.
func registerChatRoute(mux *http.ServeMux, opts ServerOptions) {
	client, err := chat.NewAnthropicClient(opts.BackendSettings.AnthropicAPIKey)
	if err != nil {
		if errors.Is(err, chat.ErrAPIKeyMissing) {
			log.Warn().Msg("SIMPLECAL_ANTHROPIC_API_KEY not set — /api/chat will return 503")
		} else {
			log.Error().Err(err).Msg("chat client init failed")
		}
		mux.Handle("POST /api/chat", chat.NewHandler(nil))
		return
	}
	mux.Handle("POST /api/chat", chat.NewHandler(client))
}
