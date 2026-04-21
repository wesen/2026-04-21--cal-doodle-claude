import {
  Page,
  TopRail,
  SideNav,
  SectionHead,
  Button,
  Card,
  Eyebrow,
} from "../../components";
import { useGetDashboardQuery } from "../../store/api";
import type { Tone } from "../../types";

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

function StatSkeleton() {
  return (
    <Card>
      <div
        style={{
          height: 10,
          width: 80,
          background: "var(--color-line-2)",
          borderRadius: 4,
        }}
      />
      <div
        style={{
          height: 30,
          marginTop: 8,
          background: "var(--color-line-2)",
          borderRadius: 4,
        }}
      />
    </Card>
  );
}

function toneColor(tone: Tone | "ink"): string {
  return tone === "ink" ? "var(--color-ink)" : `var(--tone-${tone})`;
}

export function DashboardPage() {
  const dashQ = useGetDashboardQuery();
  const stats = dashQ.data?.stats ?? [];
  const upcoming = dashQ.data?.upcoming ?? [];
  const loading = dashQ.isLoading;
  const unauthorized =
    dashQ.error && "status" in dashQ.error && dashQ.error.status === 401;

  return (
    <Page
      rail={
        <TopRail
          trailing={
            <>
              <Eyebrow>Pacific · PDT</Eyebrow>
              <Avatar />
            </>
          }
        />
      }
    >
      <div style={{ flex: 1, display: "flex", gap: 20, padding: 20, minHeight: 0 }}>
        <SideNav active="Dashboard" />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 20, minHeight: 0 }}>
          <SectionHead
            eyebrow="Overview"
            title="This week"
            right={<Button variant="primary">Share booking link →</Button>}
          />

          {unauthorized && (
            <Card>
              <Eyebrow tone="ochre">Session expired</Eyebrow>
              <div style={{ marginTop: 8, fontSize: 14 }}>
                Please log in again.
              </div>
            </Card>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
            {loading
              ? Array.from({ length: 4 }).map((_, i) => <StatSkeleton key={i} />)
              : stats.map((s, i) => (
                  <Card key={i}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          background: toneColor(s.tone),
                        }}
                      />
                      <Eyebrow>{s.label}</Eyebrow>
                    </div>
                    <div
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: 30,
                        fontWeight: 400,
                        letterSpacing: "-0.8px",
                        marginTop: 8,
                        lineHeight: 1,
                      }}
                    >
                      {s.value}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--color-ink-3)", marginTop: 4 }}>
                      {s.sub}
                    </div>
                  </Card>
                ))}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.2fr 1fr",
              gap: 20,
              flex: 1,
              minHeight: 0,
            }}
          >
            <Card padded={false}>
              <div style={{ padding: "20px 24px 8px" }}>
                <Eyebrow>Upcoming</Eyebrow>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 20,
                    letterSpacing: "-0.5px",
                    marginTop: 2,
                  }}
                >
                  Next {upcoming.length || 5} meetings
                </div>
              </div>
              {loading && (
                <div style={{ padding: "14px 24px", color: "var(--color-ink-3)", fontSize: 13 }}>
                  Loading…
                </div>
              )}
              {!loading && upcoming.length === 0 && (
                <div
                  style={{
                    padding: "30px 24px",
                    color: "var(--color-ink-3)",
                    fontSize: 13,
                    textAlign: "center",
                  }}
                >
                  No meetings coming up.
                </div>
              )}
              {upcoming.map((m, i) => (
                <div
                  key={m.id ?? i}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "90px 70px 1fr auto",
                    alignItems: "center",
                    gap: 14,
                    padding: "14px 24px",
                    borderTop: "1px solid var(--color-line-2)",
                  }}
                >
                  <Eyebrow>{m.day}</Eyebrow>
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: 12,
                      color: "var(--color-ink-2)",
                    }}
                  >
                    {m.time}
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 500,
                        letterSpacing: "-0.1px",
                      }}
                    >
                      {m.title}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: "var(--color-ink-3)",
                        marginTop: 2,
                      }}
                    >
                      with {m.name}
                    </div>
                  </div>
                  <Button size="sm" variant="ghost">
                    ⋯
                  </Button>
                </div>
              ))}
            </Card>
            <Card>
              <Eyebrow>Bot activity</Eyebrow>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 20,
                  letterSpacing: "-0.5px",
                  marginTop: 2,
                }}
              >
                Last 24 hours
              </div>
              <div
                style={{
                  marginTop: 18,
                  padding: "10px 12px",
                  border: "1px dashed var(--color-line)",
                  borderRadius: 6,
                  fontSize: 12,
                  color: "var(--color-ink-3)",
                }}
              >
                Bot activity metrics are v1 placeholders — swap in real
                counters once chat telemetry lands.
              </div>
            </Card>
          </div>
        </div>
      </div>
    </Page>
  );
}
