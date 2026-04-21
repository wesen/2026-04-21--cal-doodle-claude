import {
  Page,
  Stage,
  CenterCard,
  Eyebrow,
  Token,
  Button,
} from "../../components";

export function ConfirmedPage() {
  return (
    <Page>
      <Stage>
        <CenterCard width={560}>
          <Eyebrow tone="moss">Confirmed</Eyebrow>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 42,
              fontWeight: 400,
              letterSpacing: "-1.4px",
              lineHeight: 1.05,
              marginTop: 10,
            }}
          >
            Friday, April 24
          </div>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 28,
              fontWeight: 400,
              letterSpacing: "-0.8px",
              color: "var(--color-ink-2)",
              marginTop: 4,
            }}
          >
            <Token tone="moss">5:00 – 5:30 PM</Token>
          </div>
          <div
            style={{
              height: 1,
              background: "var(--color-line)",
              margin: "28px 0",
            }}
          />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              rowGap: 14,
              columnGap: 20,
            }}
          >
            {[
              ["With", "Shawn Chen"],
              ["You", "Marta Reyes"],
              [
                "Where",
                <span
                  key="where"
                  style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}
                >
                  meet.zoom/s-chen
                </span>,
              ],
              ["Timezone", "Pacific · PDT"],
            ].map(([k, v], i) => (
              <div key={i}>
                <Eyebrow>{k as string}</Eyebrow>
                <div
                  style={{
                    fontSize: 14,
                    marginTop: 4,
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
              gap: 8,
              marginTop: 28,
              flexWrap: "wrap",
            }}
          >
            <Button variant="primary" size="lg">
              Add to calendar
            </Button>
            <Button size="lg">Copy link</Button>
            <Button variant="ghost" size="lg" style={{ marginLeft: "auto" }}>
              Reschedule
            </Button>
            <Button variant="destructive" size="lg">
              Cancel
            </Button>
          </div>
          <div
            style={{
              marginTop: 20,
              fontSize: 12,
              color: "var(--color-ink-3)",
            }}
          >
            A confirmation has been sent to{" "}
            <span style={{ fontFamily: "var(--font-mono)" }}>marta@studio.co</span>. You can
            reschedule or cancel any time before 24h before the meeting.
          </div>
        </CenterCard>
      </Stage>
    </Page>
  );
}
