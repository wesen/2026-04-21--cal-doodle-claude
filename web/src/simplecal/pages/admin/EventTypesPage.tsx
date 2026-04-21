import {
  Page,
  TopRail,
  SideNav,
  SectionHead,
  Button,
  Card,
  Eyebrow,
} from "../../components";
import type { Tone } from "../../types";

type EventType = {
  name: string;
  dur: string;
  url: string;
  tone: Tone | "ink";
  desc: string;
  primary?: boolean;
};

const TYPES: EventType[] = [
  { name: "Quick chat", dur: "15 min", url: "cal.me/shawn/15", tone: "slate", desc: "Zoom · auto-confirm" },
  { name: "Standard", dur: "30 min", url: "cal.me/shawn/30", tone: "ink", desc: "Zoom · auto-confirm", primary: true },
  { name: "Deep dive", dur: "45 min", url: "cal.me/shawn/45", tone: "moss", desc: "Zoom · approval required" },
  { name: "Coffee IRL", dur: "60 min", url: "cal.me/shawn/coffee", tone: "coral", desc: "In person · SF only" },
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

export function EventTypesPage() {
  return (
    <Page rail={<TopRail trailing={<Avatar />} />}>
      <div style={{ flex: 1, display: "flex", gap: 20, padding: 20, minHeight: 0 }}>
        <SideNav active="Event types" />
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: 20,
            minHeight: 0,
          }}
        >
          <SectionHead
            eyebrow="What can people book?"
            title="Event types"
            right={<Button variant="primary">+ New type</Button>}
          />
          <div
            style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}
          >
            {TYPES.map((t, i) => (
              <Card
                key={i}
                style={{ display: "flex", flexDirection: "column", gap: 10 }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                  <div
                    style={{
                      width: 6,
                      borderRadius: 3,
                      alignSelf: "stretch",
                      background:
                        t.tone === "ink"
                          ? "var(--color-ink)"
                          : `var(--tone-${t.tone})`,
                      minHeight: 50,
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: 22,
                        fontWeight: 400,
                        letterSpacing: "-0.5px",
                      }}
                    >
                      {t.name}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: "var(--color-ink-3)",
                        marginTop: 4,
                        fontFamily: "var(--font-mono)",
                      }}
                    >
                      {t.url}
                    </div>
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: 26,
                      fontWeight: 400,
                      letterSpacing: "-0.6px",
                      color: "var(--color-ink-2)",
                    }}
                  >
                    {t.dur}
                  </div>
                </div>
                <div
                  style={{
                    fontSize: 13,
                    color: "var(--color-ink-2)",
                    letterSpacing: "-0.1px",
                  }}
                >
                  {t.desc}
                </div>
                <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                  <Button size="sm">Edit</Button>
                  <Button size="sm" variant="ghost">
                    Copy link
                  </Button>
                  {t.primary && (
                    <div
                      style={{
                        marginLeft: "auto",
                        padding: "4px 10px",
                        borderRadius: 999,
                        background: "var(--color-line-2)",
                        fontSize: 11,
                        fontFamily: "var(--font-mono)",
                        letterSpacing: 1,
                        textTransform: "uppercase",
                        color: "var(--color-ink-2)",
                      }}
                    >
                      Default
                    </div>
                  )}
                </div>
              </Card>
            ))}
            <Card
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: 180,
                border: "1px dashed var(--color-line)",
                boxShadow: "none",
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 22,
                    fontWeight: 400,
                    letterSpacing: "-0.5px",
                    color: "var(--color-ink-2)",
                  }}
                >
                  + Create
                </div>
                <div
                  style={{
                    fontSize: 12,
                    marginTop: 4,
                    color: "var(--color-ink-3)",
                  }}
                >
                  e.g. "Office hours", "Podcast slot"
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </Page>
  );
}
