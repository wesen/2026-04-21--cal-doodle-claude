import {
  Page,
  TopRail,
  SideNav,
  SectionHead,
  Card,
  Eyebrow,
  Button,
} from "../../components";

type App = {
  name: string;
  status: "connected" | "available" | "later";
  by: string;
  key: string;
  live?: boolean;
};

const APPS: App[] = [
  { name: "Google Calendar", status: "connected", by: "shawn@goodco.xyz", key: "GC", live: true },
  { name: "Zoom", status: "connected", by: "auto-create links", key: "ZM", live: true },
  { name: "Apple Calendar", status: "available", by: "one-way sync", key: "AC" },
  { name: "Outlook", status: "available", by: "coming soon", key: "OL" },
  { name: "Google Meet", status: "available", by: "free alternative to Zoom", key: "GM" },
  { name: "Stripe", status: "later", by: "paid bookings — post-MVP", key: "ST" },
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

export function IntegrationsPage() {
  return (
    <Page rail={<TopRail trailing={<Avatar />} />}>
      <div style={{ flex: 1, display: "flex", gap: 20, padding: 20, minHeight: 0 }}>
        <SideNav active="Integrations" />
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: 16,
            minHeight: 0,
          }}
        >
          <SectionHead eyebrow="Hooked in · preview only" title="Integrations" />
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
            Integrations wiring is deferred — backend endpoints don't exist
            yet. This page is a design preview showing the intended UX.
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 14 }}>
            {APPS.map((a) => (
              <Card
                key={a.key}
                style={{ display: "flex", gap: 14, alignItems: "center" }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 8,
                    background: a.live ? "var(--color-ink)" : "var(--color-paper)",
                    color: a.live ? "var(--color-card)" : "var(--color-ink-3)",
                    border: a.live
                      ? "1px solid var(--color-ink)"
                      : "1px solid var(--color-line)",
                    display: "grid",
                    placeItems: "center",
                    fontFamily: "var(--font-display)",
                    fontSize: 15,
                    letterSpacing: "-0.4px",
                  }}
                >
                  {a.key}
                </div>
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 500,
                      letterSpacing: "-0.1px",
                    }}
                  >
                    {a.name}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: "var(--color-ink-3)",
                      marginTop: 2,
                    }}
                  >
                    {a.by}
                  </div>
                </div>
                {a.live ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        background: "var(--tone-moss)",
                      }}
                    />
                    <Eyebrow tone="moss">Connected</Eyebrow>
                  </div>
                ) : (
                  <Button size="sm">
                    {a.status === "later" ? "Notify me" : "Connect"}
                  </Button>
                )}
              </Card>
            ))}
          </div>
        </div>
      </div>
    </Page>
  );
}
