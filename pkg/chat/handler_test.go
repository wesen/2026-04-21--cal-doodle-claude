package chat

import (
	"bytes"
	"context"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

// fakeClient feeds canned events into an in-memory stream.
type fakeClient struct {
	events []Event
	lastReq Request
}

func (f *fakeClient) Stream(_ context.Context, req Request) (EventStream, error) {
	f.lastReq = req
	ch := make(chan Event, len(f.events)+1)
	for _, e := range f.events {
		ch <- e
	}
	close(ch)
	return &fakeStream{ch: ch}, nil
}

type fakeStream struct{ ch chan Event }

func (f *fakeStream) Events() <-chan Event { return f.ch }
func (f *fakeStream) Err() error            { return nil }
func (f *fakeStream) Close() error          { return nil }

func postChat(t *testing.T, h http.Handler, body string) *http.Response {
	t.Helper()
	req := httptest.NewRequest(http.MethodPost, "/api/chat", strings.NewReader(body))
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	return rec.Result()
}

func TestHandler503WhenNoClient(t *testing.T) {
	h := NewHandler(nil)
	resp := postChat(t, h, `{"message":"hi"}`)
	if resp.StatusCode != http.StatusServiceUnavailable {
		t.Fatalf("status = %d, want 503", resp.StatusCode)
	}
}

func TestHandler400OnEmptyMessage(t *testing.T) {
	h := NewHandler(&fakeClient{})
	resp := postChat(t, h, `{"message":""}`)
	if resp.StatusCode != http.StatusBadRequest {
		t.Fatalf("status = %d, want 400", resp.StatusCode)
	}
}

func TestHandlerStreamsSSE(t *testing.T) {
	fake := &fakeClient{
		events: []Event{
			{Type: EventTypeText, Text: "Reading "},
			{Type: EventTypeText, Text: "your request…"},
			{Type: EventTypeParse, Parse: &Parse{
				Windows:      []Window{{Days: []int{4}, StartMin: 17 * 60, EndMin: 24 * 60}},
				DurationMins: 30,
			}},
			{Type: EventTypeDone, Usage: &Usage{InputTokens: 420, OutputTokens: 42}},
		},
	}
	h := NewHandler(fake)

	req := httptest.NewRequest(http.MethodPost, "/api/chat", strings.NewReader(
		`{"hostSlug":"shawn","message":"fri after 5","durationMins":30}`,
	))
	rec := httptest.NewRecorder()

	done := make(chan struct{})
	go func() {
		h.ServeHTTP(rec, req)
		close(done)
	}()
	select {
	case <-done:
	case <-time.After(2 * time.Second):
		t.Fatal("handler timed out")
	}

	resp := rec.Result()
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("status = %d, want 200", resp.StatusCode)
	}
	if ct := resp.Header.Get("Content-Type"); ct != "text/event-stream" {
		t.Errorf("content-type = %q, want text/event-stream", ct)
	}
	body, _ := io.ReadAll(resp.Body)

	got := string(body)
	for _, want := range []string{
		"event: text",
		"Reading ",
		"your request",
		"event: parse",
		"\"windows\":",
		"event: done",
		"\"inputTokens\":420",
	} {
		if !bytes.Contains(body, []byte(want)) {
			t.Errorf("body missing %q:\n%s", want, got)
		}
	}

	// Parsed event should include the window from our fake.
	if fake.lastReq.HostSlug != "shawn" || fake.lastReq.Message != "fri after 5" {
		t.Errorf("forwarded request = %+v", fake.lastReq)
	}
}

func TestHandlerSurfacesStreamError(t *testing.T) {
	h := NewHandler(&fakeClient{
		events: []Event{
			{Type: EventTypeError, Text: "boom"},
		},
	})
	resp := postChat(t, h, `{"message":"hi"}`)
	if resp.StatusCode != http.StatusOK { // SSE body, not HTTP error
		t.Fatalf("status = %d, want 200", resp.StatusCode)
	}
	body, _ := io.ReadAll(resp.Body)
	if !bytes.Contains(body, []byte("event: error")) || !bytes.Contains(body, []byte("boom")) {
		t.Errorf("body missing error frame:\n%s", body)
	}
}

// Round-trip a Parse through JSON to catch field-name drift between the
// Go struct and the tool schema.
func TestParseJSONRoundTrip(t *testing.T) {
	p := Parse{
		Windows: []Window{
			{Days: []int{4, 5}, StartMin: 1020, EndMin: 1380},
		},
		DurationMins: 30,
		Tone:         "coral",
		Note:         "weekend afternoons",
	}
	b, err := json.Marshal(p)
	if err != nil {
		t.Fatal(err)
	}
	var back Parse
	if err := json.Unmarshal(b, &back); err != nil {
		t.Fatal(err)
	}
	if back.Windows[0].StartMin != 1020 || back.DurationMins != 30 || back.Tone != "coral" {
		t.Errorf("round trip lost fields: %+v", back)
	}
}
