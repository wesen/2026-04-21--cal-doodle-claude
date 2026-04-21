import {
  Phone,
  MobileBar,
  BottomNav,
  Button,
  Duration,
  Eyebrow,
  Token,
  Input,
  Message,
} from "../../components";

export function MobileChatPage() {
  return (
    <Phone>
      <MobileBar
        title="Chat"
        leading={<Button size="sm" variant="ghost">←</Button>}
        trailing={<Button size="sm">📅 Grid</Button>}
      />
      <div
        style={{
          flex: 1,
          padding: "8px 14px 10px",
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            minHeight: 0,
            background: "var(--color-card)",
            border: "1px solid var(--color-line)",
            borderRadius: 8,
            boxShadow: "var(--shadow-card)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "14px 16px 12px",
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: "var(--color-ink)",
                color: "var(--color-card)",
                display: "grid",
                placeItems: "center",
                fontFamily: "var(--font-display)",
                fontSize: 13,
              }}
            >
              S
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <Eyebrow>Host</Eyebrow>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 16,
                  letterSpacing: "-0.4px",
                  lineHeight: 1.1,
                  whiteSpace: "nowrap",
                }}
              >
                Shawn Chen
              </div>
            </div>
            <Duration value="30m" />
          </div>
          <div
            style={{
              height: 1,
              background: "rgba(23,23,26,0.08)",
              margin: "0 16px",
            }}
          />

          <div
            style={{
              flex: 1,
              padding: "12px 16px 6px",
              display: "flex",
              flexDirection: "column",
              minHeight: 0,
              overflow: "hidden",
            }}
          >
            <Eyebrow style={{ marginBottom: 4 }}>Conversation</Eyebrow>
            <div style={{ flex: 1, overflow: "hidden" }}>
              <Message from="bot" time="2:04">
                Hi — when works? Plain english is fine.
              </Message>
              <Message from="user" time="2:04">
                Free <Token tone="coral">fridays after 5</Token> and{" "}
                <Token tone="coral">saturdays before dinner</Token>.
              </Message>
              <Message from="bot" time="2:04">
                Reading as <Token tone="slate">Fri ≥ 17:00</Token> and{" "}
                <Token tone="slate">Sat &lt; 18:00</Token>. Found <b>4 openings</b>.
              </Message>
              <Message from="user" time="2:05">
                fri 5 pls
              </Message>
              <Message from="bot" time="2:05" last>
                Got it — <Token tone="moss">Fri 5:00–5:30 PM</Token> is held for 10 min.
              </Message>
            </div>
          </div>

          <div
            style={{
              margin: "0 16px 10px",
              borderTop: "1px solid var(--color-line-2)",
              paddingTop: 10,
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <Eyebrow tone="moss">Hold · 09:42</Eyebrow>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 15,
                  letterSpacing: "-0.4px",
                  marginTop: 1,
                }}
              >
                Fri, Apr 24 · <Token tone="moss">5:00 – 5:30 PM</Token>
              </div>
            </div>
            <Button size="sm" variant="primary">
              Confirm →
            </Button>
          </div>

          <div
            style={{
              padding: "10px 14px 12px",
              borderTop: "1px solid var(--color-line-2)",
            }}
          >
            <Input placeholder='"actually make it 15 min"' caret action="Send" />
          </div>
        </div>
      </div>
      <BottomNav active="Chat" />
    </Phone>
  );
}
