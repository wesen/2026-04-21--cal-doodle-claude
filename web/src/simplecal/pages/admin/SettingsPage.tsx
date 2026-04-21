import {
  Page,
  TopRail,
  SideNav,
  SectionHead,
  Card,
  Eyebrow,
  Button,
  Field,
  Toggle,
} from "../../components";

const PREFS: Array<[string, boolean]> = [
  ["Email on new booking", true],
  ["Email on reschedule", true],
  ["Email on cancellation", true],
  ["SMS reminders (day of)", false],
  ["Weekly digest (Mondays)", true],
  ["Bot summary (end of day)", false],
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

export function SettingsPage() {
  return (
    <Page rail={<TopRail trailing={<Avatar />} />}>
      <div style={{ flex: 1, display: "flex", gap: 20, padding: 20, minHeight: 0 }}>
        <SideNav active="Settings" />
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: 16,
            minHeight: 0,
          }}
        >
          <SectionHead eyebrow="Account · preview only" title="Settings" />
          <div
            style={{
              padding: "10px 12px",
              border: "1px dashed var(--color-line)",
              borderRadius: 6,
              background: "var(--color-paper)",
              fontSize: 12,
              color: "var(--color-ink-3)",
            }}
          >
            Settings wiring is deferred — no backend endpoints for profile
            or notification preferences yet. Read-only preview.
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Card>
              <Eyebrow>Profile</Eyebrow>
              <div
                style={{
                  display: "flex",
                  gap: 14,
                  alignItems: "center",
                  marginTop: 14,
                }}
              >
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: "50%",
                    background: "var(--color-ink)",
                    color: "var(--color-card)",
                    display: "grid",
                    placeItems: "center",
                    fontFamily: "var(--font-display)",
                    fontSize: 24,
                    letterSpacing: "-0.5px",
                  }}
                >
                  S
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: 22,
                      letterSpacing: "-0.5px",
                    }}
                  >
                    Shawn Chen
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: "var(--color-ink-3)",
                      fontFamily: "var(--font-mono)",
                    }}
                  >
                    cal.me/shawn
                  </div>
                </div>
                <Button size="sm" style={{ marginLeft: "auto" }}>
                  Change
                </Button>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                  marginTop: 18,
                }}
              >
                <Field label="Email" value="shawn@goodco.xyz" mono />
                <Field label="Timezone" value="Pacific · PDT" />
                <Field label="Language" value="English" />
                <Field label="Date format" value="Apr 24, 2026" />
              </div>
            </Card>
            <Card>
              <Eyebrow>Notifications</Eyebrow>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                  marginTop: 14,
                }}
              >
                {PREFS.map(([label, on], i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "10px 0",
                      borderBottom:
                        i < PREFS.length - 1 ? "1px solid var(--color-line-2)" : "none",
                    }}
                  >
                    <div
                      style={{ fontSize: 13, flex: 1, letterSpacing: "-0.1px" }}
                    >
                      {label}
                    </div>
                    <Toggle on={on} />
                  </div>
                ))}
              </div>
            </Card>
          </div>
          <Card style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div>
              <Eyebrow>Danger zone</Eyebrow>
              <div
                style={{
                  fontSize: 13,
                  color: "var(--color-ink-2)",
                  marginTop: 4,
                  letterSpacing: "-0.1px",
                }}
              >
                Export your data or delete your account. This can't be undone.
              </div>
            </div>
            <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
              <Button>Export data</Button>
              <Button variant="destructive">Delete account</Button>
            </div>
          </Card>
        </div>
      </div>
    </Page>
  );
}
