import {
  Phone,
  MobileBar,
  BottomNav,
  Button,
  Eyebrow,
} from "../../components";
import { AuthGate } from "../../auth/AuthGate";
import { useGetDashboardQuery, useGetHostQuery } from "../../store/api";
import { useAppSelector } from "../../store";
import type { Tone } from "../../types";

function toneBg(tone: Tone | "ink"): string {
  return tone === "ink" ? "var(--color-ink)" : `var(--tone-${tone})`;
}

function DashboardInner() {
  const hostSlug = useAppSelector((s) => s.booking.hostSlug);
  const hostQ = useGetHostQuery(hostSlug);
  const dashQ = useGetDashboardQuery();
  const stats = dashQ.data?.stats ?? [];
  const upcoming = dashQ.data?.upcoming ?? [];

  return (
    <Phone>
      <MobileBar
        title="This week"
        trailing={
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
              fontSize: 12,
            }}
          >
            {hostQ.data?.initial ?? "S"}
          </div>
        }
      />

      <div
        style={{
          flex: 1,
          overflow: "auto",
          padding: "14px 14px 8px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        {dashQ.isLoading && (
          <div style={{ color: "var(--color-ink-3)", fontSize: 13 }}>Loading…</div>
        )}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {stats.slice(0, 4).map((s, i) => (
            <div
              key={i}
              style={{
                background: "var(--color-card)",
                border: "1px solid var(--color-line)",
                borderRadius: 8,
                padding: 12,
                boxShadow: "var(--shadow-card)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: "50%",
                    background: toneBg(s.tone),
                  }}
                />
                <Eyebrow>{s.label}</Eyebrow>
              </div>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 22,
                  letterSpacing: "-0.6px",
                  marginTop: 4,
                }}
              >
                {s.value}
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            background: "var(--color-card)",
            border: "1px solid var(--color-line)",
            borderRadius: 8,
            boxShadow: "var(--shadow-card)",
            overflow: "hidden",
          }}
        >
          <div style={{ padding: "14px 16px 8px" }}>
            <Eyebrow>Upcoming</Eyebrow>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 18,
                letterSpacing: "-0.5px",
                marginTop: 2,
              }}
            >
              Next {upcoming.length} meetings
            </div>
          </div>
          {upcoming.length === 0 && !dashQ.isLoading && (
            <div
              style={{
                padding: "20px 16px",
                color: "var(--color-ink-3)",
                fontSize: 12,
                textAlign: "center",
              }}
            >
              None.
            </div>
          )}
          {upcoming.map((m, i) => (
            <div
              key={m.id ?? i}
              style={{
                padding: "12px 16px",
                borderTop: "1px solid var(--color-line-2)",
                display: "grid",
                gridTemplateColumns: "70px 1fr auto",
                gap: 10,
                alignItems: "center",
              }}
            >
              <Eyebrow>{m.day}</Eyebrow>
              <div>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 500,
                    letterSpacing: "-0.1px",
                  }}
                >
                  {m.name}
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: "var(--color-ink-3)",
                    fontFamily: "var(--font-mono)",
                    marginTop: 2,
                  }}
                >
                  {m.time}
                </div>
              </div>
              <Button size="sm" variant="ghost">
                ⋯
              </Button>
            </div>
          ))}
        </div>
      </div>
      <BottomNav active="Meetings" />
    </Phone>
  );
}

export function MobileDashboardPage() {
  return (
    <AuthGate>
      <DashboardInner />
    </AuthGate>
  );
}
