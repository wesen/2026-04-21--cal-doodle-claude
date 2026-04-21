import {
  Page,
  TopRail,
  SideNav,
  SectionHead,
  Button,
  Card,
  Eyebrow,
} from "../../components";
import { useAppSelector } from "../../store";
import { useGetEventTypesQuery, useGetHostQuery } from "../../store/api";
import type { Tone } from "../../types";

function toneBar(tone: string): string {
  if (tone === "ink" || !tone) return "var(--color-ink)";
  return `var(--tone-${tone})`;
}

function Avatar({ initial = "S" }: { initial?: string }) {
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
      {initial}
    </div>
  );
}

export function EventTypesPage() {
  const hostSlug = useAppSelector((s) => s.booking.hostSlug);
  const hostQ = useGetHostQuery(hostSlug);
  const typesQ = useGetEventTypesQuery(hostSlug);
  const types = typesQ.data ?? [];

  return (
    <Page rail={<TopRail trailing={<Avatar initial={hostQ.data?.initial ?? "S"} />} />}>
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
            right={<Button variant="primary" disabled>+ New type</Button>}
          />

          {typesQ.isLoading && (
            <div style={{ color: "var(--color-ink-3)", fontSize: 13 }}>Loading…</div>
          )}
          {!typesQ.isLoading && types.length === 0 && (
            <Card>
              <Eyebrow tone="slate">No event types</Eyebrow>
              <div style={{ marginTop: 8, fontSize: 13 }}>
                None configured for this host. Seed the DB migration or add via
                a future admin flow.
              </div>
            </Card>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
            {types.map((t) => (
              <Card
                key={t.slug}
                style={{ display: "flex", flexDirection: "column", gap: 10 }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                  <div
                    style={{
                      width: 6,
                      borderRadius: 3,
                      alignSelf: "stretch",
                      background: toneBar((t.tone || "ink") as Tone | "ink"),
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
                      {hostSlug}/{t.slug}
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
                    {t.durationMins} min
                  </div>
                </div>
                <div style={{ fontSize: 13, color: "var(--color-ink-2)", letterSpacing: "-0.1px" }}>
                  {t.description || t.location || "—"}
                </div>
                <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                  <Button size="sm" disabled>Edit</Button>
                  <Button size="sm" variant="ghost" disabled>
                    Copy link
                  </Button>
                  {t.isDefault && (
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
                    color: "var(--color-ink-3)",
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
                  CRUD for event types is deferred — backend endpoint exists
                  but no POST/PATCH/DELETE yet.
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </Page>
  );
}
