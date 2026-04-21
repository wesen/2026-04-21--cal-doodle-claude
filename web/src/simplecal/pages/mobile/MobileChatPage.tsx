import {
  Phone,
  MobileBar,
  BottomNav,
  Button,
  Duration,
  Eyebrow,
  Token,
  Message,
  ChatInput,
} from "../../components";
import { useAppDispatch, useAppSelector, setChatDraft, setStage } from "../../store";
import { useGetHostQuery } from "../../store/api";
import { useChatStream } from "../../store/useChatStream";

function formatTimeRange(startIso: string, endIso: string): string {
  const opts: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };
  return `${new Date(startIso).toLocaleTimeString(undefined, opts)} – ${new Date(endIso).toLocaleTimeString(undefined, opts)}`;
}

function useRemaining(expiresAt: string | null | undefined): string {
  if (!expiresAt) return "—";
  const ms = new Date(expiresAt).getTime() - Date.now();
  if (ms <= 0) return "00:00";
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function MobileChatPage() {
  const dispatch = useAppDispatch();
  const hostSlug = useAppSelector((s) => s.booking.hostSlug);
  const durationMins = useAppSelector((s) => s.booking.durationMins);
  const chatDraft = useAppSelector((s) => s.booking.chatDraft);
  const messages = useAppSelector((s) => s.booking.chatMessages);
  const activeHold = useAppSelector((s) => s.booking.activeHold);

  const hostQ = useGetHostQuery(hostSlug);
  const chat = useChatStream();
  const countdown = useRemaining(activeHold?.expiresAt);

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
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px 12px" }}>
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
              {hostQ.data?.initial ?? "S"}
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
                {hostQ.data?.name ?? "…"}
              </div>
            </div>
            <Duration value={`${durationMins}m`} />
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
              overflow: "auto",
            }}
          >
            <Eyebrow style={{ marginBottom: 4 }}>Conversation</Eyebrow>
            {messages.length === 0 && (
              <Message from="bot" time="now" last>
                Hi — when works? Plain english is fine.
              </Message>
            )}
            {messages.map((m, i) => (
              <Message
                key={i}
                from={m.role === "user" ? "user" : "bot"}
                time={m.time}
                last={i === messages.length - 1}
              >
                {m.text || (m.streaming ? <em style={{ color: "var(--color-ink-3)" }}>…</em> : null)}
              </Message>
            ))}
          </div>

          {activeHold && (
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
                <Eyebrow tone="moss">Hold · {countdown}</Eyebrow>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 15,
                    letterSpacing: "-0.4px",
                    marginTop: 1,
                  }}
                >
                  <Token tone="moss">
                    {formatTimeRange(activeHold.startUtc, activeHold.endUtc)}
                  </Token>
                </div>
              </div>
              <Button
                size="sm"
                variant="primary"
                onClick={() => dispatch(setStage("details"))}
              >
                Confirm →
              </Button>
            </div>
          )}

          <div style={{ padding: "10px 14px 12px", borderTop: "1px solid var(--color-line-2)" }}>
            <ChatInput
              value={chatDraft}
              onChange={(v) => dispatch(setChatDraft(v))}
              onSubmit={() => chat.send(chatDraft)}
              disabled={chat.status === "streaming" || chat.status === "disabled"}
              placeholder='"actually make it 15 min"'
              hint={
                chat.status === "disabled"
                  ? "Set SIMPLECAL_ANTHROPIC_API_KEY"
                  : undefined
              }
            />
          </div>
        </div>
      </div>
      <BottomNav active="Chat" />
    </Phone>
  );
}
