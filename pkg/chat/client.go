// Package chat turns plain-English availability requests into structured
// proposal windows via Claude's tool use, then streams the assistant's
// reply to the browser over Server-Sent Events.
package chat

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"

	"github.com/anthropics/anthropic-sdk-go"
	"github.com/anthropics/anthropic-sdk-go/option"
	"github.com/anthropics/anthropic-sdk-go/packages/ssestream"
)

// Client is the minimal surface the HTTP handler needs. Abstracted so tests
// can substitute a recording fake without an API key.
type Client interface {
	Stream(ctx context.Context, req Request) (EventStream, error)
}

// Request is a chat turn the frontend wants an assistant reply for.
type Request struct {
	HostSlug     string    `json:"hostSlug"`
	DurationMins int       `json:"durationMins"`
	History      []Message `json:"history"`
	Message      string    `json:"message"`
}

// Message is one prior conversational turn.
type Message struct {
	Role string `json:"role"` // "user" | "assistant"
	Text string `json:"text"`
}

// EventStream yields Events until closed. Implementations push into Events
// and close it when the turn ends; Err() holds any terminal error.
type EventStream interface {
	Events() <-chan Event
	Err() error
	Close() error
}

// Event is a normalised unit the HTTP handler re-packages as an SSE frame.
type Event struct {
	Type EventType `json:"type"`

	// TextDelta populated when Type == EventTypeText.
	Text string `json:"text,omitempty"`

	// Parse populated when Type == EventTypeParse — structured tool output.
	Parse *Parse `json:"parse,omitempty"`

	// Usage populated when Type == EventTypeDone.
	Usage *Usage `json:"usage,omitempty"`
}

// EventType is the SSE event name.
type EventType string

const (
	EventTypeText  EventType = "text"  // incremental assistant text
	EventTypeParse EventType = "parse" // a parse_availability tool call's output
	EventTypeDone  EventType = "done"  // turn complete; stream will close
	EventTypeError EventType = "error"
)

// Parse is the structured output of the parse_availability tool.
// Day numbers follow the frontend convention (0=Monday..6=Sunday).
type Parse struct {
	Windows      []Window `json:"windows"`
	DurationMins int      `json:"durationMins"`
	Tone         string   `json:"tone,omitempty"`
	Note         string   `json:"note,omitempty"`
}

// Window is a sub-day range: a span of minutes on a set of weekdays.
type Window struct {
	Days     []int `json:"days"`     // 0=Mon..6=Sun
	StartMin int   `json:"startMin"` // minutes since midnight, inclusive
	EndMin   int   `json:"endMin"`   // minutes since midnight, exclusive
}

// Usage is optionally reported on EventTypeDone.
type Usage struct {
	InputTokens        int `json:"inputTokens"`
	OutputTokens       int `json:"outputTokens"`
	CacheReadTokens    int `json:"cacheReadTokens,omitempty"`
	CacheWriteTokens   int `json:"cacheWriteTokens,omitempty"`
}

// ErrAPIKeyMissing is returned by NewAnthropicClient when no key is set.
var ErrAPIKeyMissing = errors.New("anthropic API key not configured")

// NewAnthropicClient constructs the real SDK-backed implementation. Returns
// ErrAPIKeyMissing if apiKey == "" so the caller can 503 at the HTTP layer.
func NewAnthropicClient(apiKey string) (*AnthropicClient, error) {
	if apiKey == "" {
		return nil, ErrAPIKeyMissing
	}
	return &AnthropicClient{
		sdk: anthropic.NewClient(option.WithAPIKey(apiKey)),
	}, nil
}

// AnthropicClient is the production Client wrapping anthropic-sdk-go.
type AnthropicClient struct {
	sdk anthropic.Client
}

var _ Client = (*AnthropicClient)(nil)

// Stream issues a Messages request with streaming + the parse_availability
// tool and normalises the SDK event loop into our Event channel.
func (c *AnthropicClient) Stream(ctx context.Context, req Request) (EventStream, error) {
	params := buildParams(req)
	stream := c.sdk.Messages.NewStreaming(ctx, params)

	out := &sdkStream{
		events: make(chan Event, 16),
	}
	go out.consume(stream)
	return out, nil
}

type sdkStream struct {
	events chan Event
	err    error
}

func (s *sdkStream) Events() <-chan Event { return s.events }
func (s *sdkStream) Err() error           { return s.err }
func (s *sdkStream) Close() error {
	// Channel is closed by consume(); nothing to do here.
	return nil
}

// consume runs the SDK streaming loop and emits normalised Events. Text
// deltas stream as EventTypeText; whenever a tool_use block (parse_availability)
// finishes, the fully-accumulated JSON is decoded and emitted as EventTypeParse.
func (s *sdkStream) consume(stream *ssestream.Stream[anthropic.MessageStreamEventUnion]) {
	defer close(s.events)

	// Track the currently-open tool_use block, if any. The SDK streams
	// tool input as InputJSONDelta chunks which we concatenate and parse
	// when the block closes.
	type openTool struct {
		name    string
		builder []byte
	}
	var tool *openTool
	message := anthropic.Message{}

	for stream.Next() {
		event := stream.Current()
		message.Accumulate(event) //nolint:errcheck

		switch e := event.AsAny().(type) {
		case anthropic.ContentBlockStartEvent:
			switch block := e.ContentBlock.AsAny().(type) {
			case anthropic.ToolUseBlock:
				tool = &openTool{name: block.Name}
			}
		case anthropic.ContentBlockDeltaEvent:
			switch d := e.Delta.AsAny().(type) {
			case anthropic.TextDelta:
				s.events <- Event{Type: EventTypeText, Text: d.Text}
			case anthropic.InputJSONDelta:
				if tool != nil {
					tool.builder = append(tool.builder, d.PartialJSON...)
				}
			}
		case anthropic.ContentBlockStopEvent:
			if tool != nil {
				if tool.name == "parse_availability" && len(tool.builder) > 0 {
					parse, err := decodeParse(tool.builder)
					if err == nil {
						s.events <- Event{Type: EventTypeParse, Parse: parse}
					} else {
						s.events <- Event{Type: EventTypeError, Text: fmt.Sprintf("decode parse: %v", err)}
					}
				}
				tool = nil
			}
		}
	}

	if err := stream.Err(); err != nil {
		s.err = err
		s.events <- Event{Type: EventTypeError, Text: err.Error()}
		return
	}

	s.events <- Event{Type: EventTypeDone, Usage: &Usage{
		InputTokens:      int(message.Usage.InputTokens),
		OutputTokens:     int(message.Usage.OutputTokens),
		CacheReadTokens:  int(message.Usage.CacheReadInputTokens),
		CacheWriteTokens: int(message.Usage.CacheCreationInputTokens),
	}}
}

func decodeParse(raw []byte) (*Parse, error) {
	var p Parse
	if err := json.Unmarshal(raw, &p); err != nil {
		return nil, err
	}
	return &p, nil
}
