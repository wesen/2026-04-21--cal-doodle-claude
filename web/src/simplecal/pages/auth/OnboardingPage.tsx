import {
  Page,
  Stage,
  TopRail,
  Eyebrow,
  Card,
  Field,
  Toggle,
  Chip,
  Input,
  Button,
} from "../../components";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const ENABLED = [true, true, true, true, true, false, false];

export function OnboardingPage() {
  return (
    <Page rail={<TopRail trailing={<Eyebrow>Step 2 of 3 · Hours</Eyebrow>} />}>
      <Stage>
        <div
          style={{ width: 680, display: "flex", flexDirection: "column", gap: 20 }}
        >
          <div>
            <Eyebrow>Onboarding</Eyebrow>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 36,
                fontWeight: 400,
                letterSpacing: "-1.1px",
                lineHeight: 1.05,
                marginTop: 4,
              }}
            >
              When are you generally available?
            </div>
            <div
              style={{
                fontSize: 14,
                color: "var(--color-ink-2)",
                marginTop: 8,
                maxWidth: 520,
                lineHeight: 1.5,
              }}
            >
              Set rough hours now — you can override any week in plain english from the
              availability screen.
            </div>
          </div>

          <Card padded={false}>
            {DAYS.map((d, i) => (
              <div
                key={d}
                style={{
                  display: "grid",
                  gridTemplateColumns: "120px 1fr 140px 140px",
                  alignItems: "center",
                  gap: 16,
                  padding: "14px 20px",
                  borderBottom:
                    i < DAYS.length - 1 ? "1px solid var(--color-line-2)" : "none",
                  opacity: ENABLED[i] ? 1 : 0.5,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Toggle on={ENABLED[i]} />
                  <div style={{ fontWeight: 500, fontSize: 14, letterSpacing: "-0.1px" }}>
                    {d}
                  </div>
                </div>
                <div
                  style={{
                    fontSize: 13,
                    color: "var(--color-ink-3)",
                    fontFamily: "var(--font-mono)",
                  }}
                >
                  {ENABLED[i] ? "09:00 – 17:00" : "Unavailable"}
                </div>
                <Field label="Start" value={ENABLED[i] ? "09:00" : ""} mono />
                <Field label="End" value={ENABLED[i] ? "17:00" : ""} mono />
              </div>
            ))}
          </Card>

          <Card>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
              <div
                style={{
                  width: 30,
                  height: 30,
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
                    color: "var(--color-ink)",
                    letterSpacing: "-0.1px",
                    marginTop: 4,
                    lineHeight: 1.5,
                  }}
                >
                  Got your weekly hours. Anything that bends the rules? Tell me in plain english —
                  it'll show up as a rule on the availability screen.
                </div>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 6,
                    marginTop: 12,
                  }}
                >
                  {[
                    "no mornings before 10",
                    "fridays are focus time after 1pm",
                    "15 min buffer between meetings",
                    "away Apr 28–May 2",
                  ].map((s) => (
                    <Chip key={s}>{s}</Chip>
                  ))}
                </div>
                <div style={{ marginTop: 12 }}>
                  <Input
                    placeholder='"no meetings on my birthday, April 28"'
                    caret
                    action="Add"
                  />
                </div>
              </div>
            </div>
          </Card>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "14px 18px",
              background: "var(--color-paper)",
              border: "1px dashed var(--tone-slate)",
              borderRadius: 6,
            }}
          >
            <Eyebrow tone="slate">Tip</Eyebrow>
            <div
              style={{
                fontSize: 13,
                color: "var(--color-ink-2)",
                letterSpacing: "-0.1px",
              }}
            >
              Skip this if you like — you can add rules anytime from <b>Availability</b>.
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button>Back</Button>
            <Button variant="primary" size="lg">
              Continue →
            </Button>
          </div>
        </div>
      </Stage>
    </Page>
  );
}
