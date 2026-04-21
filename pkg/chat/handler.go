package chat

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"

	"github.com/rs/zerolog/log"
)

// Handler exposes POST /api/chat. When the Anthropic API key isn't
// configured the handler short-circuits with 503.
type Handler struct {
	client Client
}

// NewHandler constructs the HTTP handler. Pass nil to force 503 responses
// (useful for local dev without an API key).
func NewHandler(client Client) *Handler {
	return &Handler{client: client}
}

// ServeHTTP implements http.Handler. Body: { hostSlug, durationMins, history[], message }.
func (h *Handler) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	if h.client == nil {
		http.Error(w, `{"error":"chat not configured — set SIMPLECAL_ANTHROPIC_API_KEY"}`, http.StatusServiceUnavailable)
		return
	}

	var req Request
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, `{"error":"invalid JSON body"}`, http.StatusBadRequest)
		return
	}
	if req.Message == "" {
		http.Error(w, `{"error":"message required"}`, http.StatusBadRequest)
		return
	}

	flusher, ok := w.(http.Flusher)
	if !ok {
		http.Error(w, "streaming not supported", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("Connection", "keep-alive")
	w.Header().Set("X-Accel-Buffering", "no") // disable nginx buffering if proxied
	w.WriteHeader(http.StatusOK)
	flusher.Flush()

	ctx, cancel := context.WithCancel(r.Context())
	defer cancel()

	stream, err := h.client.Stream(ctx, req)
	if err != nil {
		writeSSE(w, flusher, EventTypeError, Event{Type: EventTypeError, Text: err.Error()})
		return
	}
	defer func() { _ = stream.Close() }()

	for {
		select {
		case <-ctx.Done():
			return
		case ev, ok := <-stream.Events():
			if !ok {
				return
			}
			writeSSE(w, flusher, ev.Type, ev)
			if ev.Type == EventTypeDone {
				return
			}
		}
	}
}

func writeSSE(w http.ResponseWriter, f http.Flusher, name EventType, payload Event) {
	body, err := json.Marshal(payload)
	if err != nil {
		log.Warn().Err(err).Msg("marshal SSE payload")
		return
	}
	fmt.Fprintf(w, "event: %s\ndata: %s\n\n", name, body)
	f.Flush()
}
