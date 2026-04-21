package chat

import (
	"fmt"

	"github.com/anthropics/anthropic-sdk-go"
)

// Model is the Claude model used for NLU. Sonnet 4.6 is plenty here —
// the task is parsing short English phrases into a structured schema.
const Model = anthropic.ModelClaudeSonnet4_6

// SystemPrompt anchors the assistant's voice and reminds it to call
// parse_availability whenever the user expresses preferences about when
// meetings can happen. This block is cached ephemerally so repeat turns
// in the same session don't re-pay the input cost.
const SystemPrompt = `You are the simplecal booking assistant. You help guests describe when they're available in plain English and turn that into structured windows the calendar UI can highlight.

When the user mentions days, times, recurring patterns, or exceptions (e.g. "fridays after 5", "saturdays before dinner", "mornings next week", "no tuesdays"), you MUST call the parse_availability tool to capture those constraints structurally.

Day numbers use 0=Monday, 1=Tuesday, 2=Wednesday, 3=Thursday, 4=Friday, 5=Saturday, 6=Sunday.
Times are minutes since midnight (e.g. 9 AM = 540, 5 PM = 1020). "Dinner" means 18:00 (1080) unless the user specifies.
Default duration is 30 minutes. Use 15, 45, or 60 only if the user asks.
After the tool call, write a short natural-language reply telling the user what you understood, underlining key phrases like "fridays after 5" with backticks.
Never invent times the user didn't imply.`

// buildParams constructs the MessageNewParams for a single turn.
//
// - System prompt carries cache_control: ephemeral so Anthropic caches the
//   prefix across repeat turns within ~5 min (SDK renders in order:
//   tools → system → messages, so a marker on system caches tools too).
// - The parse_availability tool schema matches the Parse/Window Go types.
func buildParams(req Request) anthropic.MessageNewParams {
	msgs := make([]anthropic.MessageParam, 0, len(req.History)+1)
	for _, m := range req.History {
		if m.Text == "" {
			continue
		}
		switch m.Role {
		case "user":
			msgs = append(msgs, anthropic.NewUserMessage(anthropic.NewTextBlock(m.Text)))
		case "assistant":
			msgs = append(msgs, anthropic.NewAssistantMessage(anthropic.NewTextBlock(m.Text)))
		}
	}
	msgs = append(msgs, anthropic.NewUserMessage(anthropic.NewTextBlock(req.Message)))

	contextLine := ""
	if req.HostSlug != "" {
		dur := req.DurationMins
		if dur == 0 {
			dur = 30
		}
		contextLine = fmt.Sprintf("\n\nBooking with host \"%s\" for a %d-minute meeting.", req.HostSlug, dur)
	}

	return anthropic.MessageNewParams{
		Model:     Model,
		MaxTokens: 1024,
		System: []anthropic.TextBlockParam{{
			Text:         SystemPrompt + contextLine,
			CacheControl: anthropic.NewCacheControlEphemeralParam(),
		}},
		Tools: []anthropic.ToolUnionParam{parseAvailabilityTool()},
		Messages: msgs,
	}
}

// parseAvailabilityTool returns the ToolParam for the NLU tool. The schema
// mirrors chat.Parse: an array of windows (days + minute ranges) plus a
// default duration.
func parseAvailabilityTool() anthropic.ToolUnionParam {
	t := anthropic.ToolParam{
		Name:        "parse_availability",
		Description: anthropic.String("Record structured availability windows when the user describes when they're free or busy."),
		InputSchema: anthropic.ToolInputSchemaParam{
			Properties: map[string]any{
				"windows": map[string]any{
					"type":        "array",
					"description": "List of recurring windows the user is available (or excluded).",
					"items": map[string]any{
						"type": "object",
						"properties": map[string]any{
							"days": map[string]any{
								"type":        "array",
								"description": "Weekday numbers: 0=Monday, 1=Tuesday, …, 6=Sunday.",
								"items": map[string]any{
									"type":    "integer",
									"minimum": 0,
									"maximum": 6,
								},
							},
							"startMin": map[string]any{
								"type":        "integer",
								"description": "Start of the window in minutes since midnight.",
								"minimum":     0,
								"maximum":     1440,
							},
							"endMin": map[string]any{
								"type":        "integer",
								"description": "End of the window in minutes since midnight (exclusive).",
								"minimum":     0,
								"maximum":     1440,
							},
						},
						"required": []string{"days", "startMin", "endMin"},
					},
				},
				"durationMins": map[string]any{
					"type":        "integer",
					"description": "Desired meeting length in minutes.",
					"minimum":     15,
					"maximum":     240,
				},
				"tone": map[string]any{
					"type":        "string",
					"description": "Colour tone for the UI: coral, slate, moss, or ochre.",
					"enum":        []string{"coral", "slate", "moss", "ochre"},
				},
				"note": map[string]any{
					"type":        "string",
					"description": "Optional short note the assistant wants the UI to surface, e.g. excluded reason.",
				},
			},
			Required: []string{"windows"},
		},
	}
	return anthropic.ToolUnionParam{OfTool: &t}
}
