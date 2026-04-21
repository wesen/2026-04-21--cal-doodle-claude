import {
  Page,
  TopRail,
  SideNav,
  SectionHead,
  Card,
  Eyebrow,
  Toggle,
  Chip,
  Input,
  Button,
  Token,
} from "../../components";
import type { Tone } from "../../types";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HRS = [true, true, true, true, true, false, false];

const RULES: Array<[string, Tone]> = [
  ["no meetings before 10am", "slate"],
  ["fridays focus after 1pm", "slate"],
  ["15m buffer between meetings", "moss"],
  ["weekends off unless urgent", "moss"],
  ["away Apr 28–May 2", "ochre"],
];

function Avatar() {
  return (
    <div
      style={{
        width: 30,
        height: 30,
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
  );
}

export function AvailabilityPage() {
  return (
    <Page rail={<TopRail trailing={<Avatar />} />}>
      <div style={{ flex: 1, display: "flex", gap: 20, padding: 20, minHeight: 0 }}>
        <SideNav active="Availability" />
        <div
          style={{
            flex: 1,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 20,
            minHeight: 0,
          }}
        >
          {/* Left — weekly hours */}
          <div
            style={{ display: "flex", flexDirection: "column", gap: 14, minHeight: 0 }}
          >
            <SectionHead eyebrow="Weekly hours" title="Default schedule" />
            <Card padded={false}>
              {DAYS.map((d, i) => (
                <div
                  key={d}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "100px 1fr 110px 110px",
                    alignItems: "center",
                    gap: 12,
                    padding: "13px 20px",
                    borderBottom:
                      i < DAYS.length - 1 ? "1px solid var(--color-line-2)" : "none",
                    opacity: HRS[i] ? 1 : 0.55,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Toggle on={HRS[i]} />
                    <div style={{ fontWeight: 500, fontSize: 13 }}>{d}</div>
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      fontFamily: "var(--font-mono)",
                      color: "var(--color-ink-3)",
                    }}
                  >
                    {HRS[i] ? "09:00 – 17:00" : "—"}
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: 12,
                      padding: "6px 8px",
                      border: "1px solid var(--color-line)",
                      borderRadius: 4,
                      background: "var(--color-card)",
                      textAlign: "center",
                    }}
                  >
                    {HRS[i] ? "09:00" : "—"}
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: 12,
                      padding: "6px 8px",
                      border: "1px solid var(--color-line)",
                      borderRadius: 4,
                      background: "var(--color-card)",
                      textAlign: "center",
                    }}
                  >
                    {HRS[i] ? "17:00" : "—"}
                  </div>
                </div>
              ))}
            </Card>
            <Eyebrow>Timezone · Pacific · PDT</Eyebrow>
          </div>

          {/* Right — NL rules as a conversation */}
          <div
            style={{ display: "flex", flexDirection: "column", gap: 14, minHeight: 0 }}
          >
            <SectionHead eyebrow="AI rules" title="Teach me, in plain english" />
            <Card
              padded={false}
              style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}
            >
              <div
                style={{
                  padding: "14px 18px",
                  borderBottom: "1px solid var(--color-line-2)",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 6,
                  alignItems: "center",
                }}
              >
                <Eyebrow style={{ marginRight: 4 }}>Active · {RULES.length}</Eyebrow>
                {RULES.map(([r, t]) => (
                  <Chip key={r} tone={t} dismissible>
                    {r}
                  </Chip>
                ))}
              </div>

              <div
                style={{
                  flex: 1,
                  padding: "14px 18px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                  overflow: "hidden",
                }}
              >
                <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: "50%",
                      background: "var(--tone-coral)",
                      color: "var(--color-card)",
                      display: "grid",
                      placeItems: "center",
                      fontFamily: "var(--font-display)",
                      fontSize: 12,
                      flexShrink: 0,
                    }}
                  >
                    S
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Eyebrow tone="coral">You</Eyebrow>
                    <div
                      style={{
                        fontSize: 13,
                        letterSpacing: "-0.1px",
                        marginTop: 3,
                        lineHeight: 1.5,
                      }}
                    >
                      also, no calls the week of june 2 — I'll be in london
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: "50%",
                      background: "var(--color-paper)",
                      border: "1px solid var(--color-line)",
                      display: "grid",
                      placeItems: "center",
                      fontFamily: "var(--font-display)",
                      fontSize: 13,
                      color: "var(--color-ink-2)",
                      flexShrink: 0,
                    }}
                  >
                    ✱
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Eyebrow tone="slate">Assistant</Eyebrow>
                    <div
                      style={{
                        fontSize: 13,
                        letterSpacing: "-0.1px",
                        marginTop: 3,
                        lineHeight: 1.5,
                      }}
                    >
                      Reading that as <Token tone="slate">no bookings</Token> from{" "}
                      <Token tone="ochre">Mon Jun 2</Token> through{" "}
                      <Token tone="ochre">Sun Jun 8</Token>. I'll add it above. Want me to
                      auto-decline any requests that land in that window, or offer slots the
                      week after?
                    </div>
                    <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                      <Button size="sm">Auto-decline</Button>
                      <Button size="sm" variant="ghost">
                        Offer week of Jun 9
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <div
                style={{
                  padding: "12px 18px 16px",
                  borderTop: "1px solid var(--color-line-2)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <Input
                  placeholder='"no back-to-back calls on tuesdays"'
                  caret
                  action="Send"
                />
                <div
                  style={{
                    fontSize: 11,
                    color: "var(--color-ink-3)",
                    letterSpacing: "-0.1px",
                  }}
                >
                  Rules layer on top of your weekly hours. Ask{" "}
                  <span style={{ color: "var(--color-ink-2)" }}>
                    "why couldn't they book tuesday?"
                  </span>{" "}
                  to see the trace.
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </Page>
  );
}
