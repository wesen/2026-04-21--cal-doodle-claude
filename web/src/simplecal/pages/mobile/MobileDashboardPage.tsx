import {
  Phone,
  MobileBar,
  BottomNav,
  Button,
  Eyebrow,
} from "../../components";
import type { Tone } from "../../types";

const STATS: Array<[string, string, Tone | "ink"]> = [
  ["Booked", "7", "ink"],
  ["Saved", "2h 14m", "moss"],
  ["Reply", "4 min", "slate"],
  ["Show", "96%", "ochre"],
];

const UPCOMING: Array<[string, string, string, Tone | "ink"]> = [
  ["Today", "2:00 PM", "Marta Reyes", "moss"],
  ["Today", "4:30 PM", "Lin Park", "ink"],
  ["Tomorrow", "10:00 AM", "Dev Singh", "ink"],
  ["Thu Apr 24", "5:00 PM", "Marta Reyes", "coral"],
];

export function MobileDashboardPage() {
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
            S
          </div>
        }
      />

      <div
        style={{
          flex: 1,
          overflow: "hidden",
          padding: "14px 14px 8px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {STATS.map(([l, v, tone], i) => (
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
                    background:
                      tone === "ink"
                        ? "var(--color-ink)"
                        : `var(--tone-${tone})`,
                  }}
                />
                <Eyebrow>{l}</Eyebrow>
              </div>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 22,
                  letterSpacing: "-0.6px",
                  marginTop: 4,
                }}
              >
                {v}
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
              Next 4 meetings
            </div>
          </div>
          {UPCOMING.map(([d, t, n], i) => (
            <div
              key={i}
              style={{
                padding: "12px 16px",
                borderTop: "1px solid var(--color-line-2)",
                display: "grid",
                gridTemplateColumns: "70px 1fr auto",
                gap: 10,
                alignItems: "center",
              }}
            >
              <Eyebrow>{d}</Eyebrow>
              <div>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 500,
                    letterSpacing: "-0.1px",
                  }}
                >
                  {n}
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: "var(--color-ink-3)",
                    fontFamily: "var(--font-mono)",
                    marginTop: 2,
                  }}
                >
                  {t}
                </div>
              </div>
              <Button size="sm" variant="ghost">
                ⋯
              </Button>
            </div>
          ))}
        </div>

        <Button full>View all meetings →</Button>
      </div>
      <BottomNav active="Meetings" />
    </Phone>
  );
}
