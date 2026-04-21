import React from "react";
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

const STATS: Array<[string, string, string, "ink" | Tone]> = [
  ["Booked", "7", "meetings this week", "ink"],
  ["Hours saved from chat", "2h 14m", "vs. back-and-forth", "moss"],
  ["Response time", "4 min", "avg. reply from bot", "slate"],
  ["Show rate", "96%", "last 30 days", "ochre"],
];

const UPCOMING: Array<[string, string, string, string, Tone | "ink"]> = [
  ["Today", "2:00 PM", "Marta Reyes", "Quarterly design review", "moss"],
  ["Today", "4:30 PM", "Lin Park", "Coffee", "ink"],
  ["Tomorrow", "10:00 AM", "Dev Singh", "Onboarding chat", "ink"],
  ["Thu Apr 24", "5:00 PM", "Marta Reyes", "Follow-up", "coral"],
  ["Fri Apr 25", "11:00 AM", "Anya Volkov", "Intro call", "ink"],
];

const ACTIVITY: Array<[string, string, Tone | "ink-3"]> = [
  ["14 conversations", "9 converted to bookings", "moss"],
  ["3 rescheduled", "via guest magic link", "slate"],
  ["1 waitlist hit", "notified guest of opening", "ochre"],
  ["0 overbooked", "hold system holding up", "ink-3"],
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

export function DashboardPage() {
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
      <div
        style={{
          flex: 1,
          display: "flex",
          gap: 20,
          padding: 20,
          minHeight: 0,
        }}
      >
        <SideNav active="Dashboard" />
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
            eyebrow="Overview"
            title="This week"
            right={<Button variant="primary">Share booking link →</Button>}
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
            {STATS.map(([label, val, sub, tone], i) => (
              <Card key={i}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background:
                        tone === "ink"
                          ? "var(--color-ink)"
                          : `var(--tone-${tone})`,
                    }}
                  />
                  <Eyebrow>{label}</Eyebrow>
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
                  {val}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: "var(--color-ink-3)",
                    marginTop: 4,
                  }}
                >
                  {sub}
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
                  Next 5 meetings
                </div>
              </div>
              {UPCOMING.map(([day, time, name, title], i) => (
                <div
                  key={i}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "90px 70px 1fr auto",
                    alignItems: "center",
                    gap: 14,
                    padding: "14px 24px",
                    borderTop: "1px solid var(--color-line-2)",
                  }}
                >
                  <Eyebrow>{day}</Eyebrow>
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: 12,
                      color: "var(--color-ink-2)",
                    }}
                  >
                    {time}
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 500,
                        letterSpacing: "-0.1px",
                      }}
                    >
                      {title}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: "var(--color-ink-3)",
                        marginTop: 2,
                      }}
                    >
                      with {name}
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
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                  marginTop: 18,
                }}
              >
                {ACTIVITY.map(([a, b, tone], i) => (
                  <div key={i} style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                    <div
                      style={{
                        width: 4,
                        height: 4,
                        borderRadius: "50%",
                        background:
                          tone === "ink-3"
                            ? "var(--color-ink-3)"
                            : `var(--tone-${tone})`,
                        marginTop: 8,
                      }}
                    />
                    <div>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 500,
                          letterSpacing: "-0.1px",
                        }}
                      >
                        {a}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: "var(--color-ink-3)",
                          marginTop: 2,
                        }}
                      >
                        {b}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 24 }}>
                <Button full>View activity log →</Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </Page>
  );
}
