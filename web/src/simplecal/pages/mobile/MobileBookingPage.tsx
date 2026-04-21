import {
  Phone,
  MobileBar,
  BottomNav,
  Button,
  Duration,
  Eyebrow,
  Token,
  Input,
  Calendar,
} from "../../components";
import type { CalendarDay, ProposalSlot } from "../../types";

const DAYS: CalendarDay[] = [
  { name: "M", date: 20 },
  { name: "T", date: 21 },
  { name: "W", date: 22 },
  { name: "T", date: 23 },
  { name: "F", date: 24 },
  { name: "S", date: 25 },
  { name: "S", date: 26 },
];
const HOURS = ["9A", "11", "1P", "3", "5"];
const SLOTS: ProposalSlot[] = [
  { day: 4, hour: 3.2, mins: 50, label: "5 PM", tone: "coral" },
  { day: 5, hour: 1.1, mins: 50, label: "11 AM", tone: "coral" },
];

export function MobileBookingPage() {
  return (
    <Phone>
      <MobileBar trailing={<Button size="sm" variant="ghost">✕</Button>} />
      <div
        style={{
          padding: "16px 16px 8px",
          display: "flex",
          flexDirection: "column",
          gap: 4,
        }}
      >
        <Eyebrow>Booking with</Eyebrow>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginTop: 4,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: "var(--color-ink)",
              color: "var(--color-card)",
              display: "grid",
              placeItems: "center",
              fontFamily: "var(--font-display)",
              fontSize: 15,
            }}
          >
            S
          </div>
          <div>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 20,
                letterSpacing: "-0.5px",
              }}
            >
              Shawn Chen
            </div>
            <div
              style={{
                fontSize: 11,
                color: "var(--color-ink-3)",
                fontFamily: "var(--font-mono)",
              }}
            >
              30 min · Zoom
            </div>
          </div>
          <div style={{ marginLeft: "auto" }}>
            <Duration value="30m" />
          </div>
        </div>
      </div>

      <div style={{ padding: "8px 14px 10px" }}>
        <div
          style={{
            background: "var(--color-card)",
            border: "1px solid var(--color-line)",
            borderRadius: 8,
            boxShadow: "var(--shadow-card)",
            overflow: "hidden",
          }}
        >
          <div style={{ padding: "12px 14px 10px" }}>
            <Eyebrow>Conversation</Eyebrow>
            <div
              style={{
                fontSize: 13,
                letterSpacing: "-0.1px",
                marginTop: 6,
                lineHeight: 1.4,
              }}
            >
              Found <b>2 openings</b> matching <Token tone="slate">fri/sat afternoon</Token>.
            </div>
          </div>
          <div
            style={{
              height: 1,
              background: "rgba(23,23,26,0.08)",
              margin: "0 14px",
            }}
          />
          <div style={{ padding: "10px 14px 12px" }}>
            <Input placeholder='"sat morning?"' caret action="Send" />
          </div>
        </div>
      </div>

      <div
        style={{
          padding: "0 14px 10px",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
        }}
      >
        <Calendar width={348} height={260} days={DAYS} hours={HOURS} slots={SLOTS} todayIdx={4} />
      </div>

      <BottomNav active="Book" />
    </Phone>
  );
}
