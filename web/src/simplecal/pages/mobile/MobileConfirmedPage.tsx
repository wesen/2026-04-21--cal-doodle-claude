import {
  Phone,
  MobileBar,
  Button,
  Eyebrow,
  Token,
} from "../../components";

const INFO: Array<[string, string, boolean?]> = [
  ["With", "Shawn Chen"],
  ["You", "Marta Reyes"],
  ["Where", "meet.zoom/s-chen", true],
  ["TZ", "Pacific · PDT"],
];

export function MobileConfirmedPage() {
  return (
    <Phone>
      <MobileBar leading={<Button size="sm" variant="ghost">✕</Button>} />
      <div
        style={{
          padding: "20px 20px 10px",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        <div>
          <Eyebrow tone="moss">Confirmed</Eyebrow>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 32,
              fontWeight: 400,
              letterSpacing: "-1px",
              lineHeight: 1.05,
              marginTop: 6,
            }}
          >
            Friday,
            <br />
            April 24
          </div>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 22,
              fontWeight: 400,
              letterSpacing: "-0.6px",
              color: "var(--color-ink-2)",
              marginTop: 8,
            }}
          >
            <Token tone="moss">5:00 – 5:30 PM</Token>
          </div>
        </div>

        <div
          style={{
            background: "var(--color-card)",
            border: "1px solid var(--color-line)",
            borderRadius: 8,
            boxShadow: "var(--shadow-card)",
            padding: 16,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          {INFO.map(([k, v, mono], i) => (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 10,
                paddingBottom: i < INFO.length - 1 ? 10 : 0,
                borderBottom:
                  i < INFO.length - 1 ? "1px solid var(--color-line-2)" : "none",
              }}
            >
              <Eyebrow>{k}</Eyebrow>
              <div
                style={{
                  fontSize: 13,
                  fontFamily: mono ? "var(--font-mono)" : "var(--font-sans)",
                  letterSpacing: "-0.1px",
                }}
              >
                {v}
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            marginTop: "auto",
          }}
        >
          <Button variant="primary" full size="lg">
            Add to calendar
          </Button>
          <Button full>Copy invite link</Button>
          <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
            <Button variant="ghost" style={{ flex: 1, justifyContent: "center" }}>
              Reschedule
            </Button>
            <Button
              variant="destructive"
              style={{ flex: 1, justifyContent: "center" }}
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </Phone>
  );
}
