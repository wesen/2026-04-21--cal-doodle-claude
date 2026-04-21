import {
  Page,
  BookingBody,
  ChatCard,
  Host,
  Message,
  Token,
  Input,
  WeekHead,
  Summary,
  Calendar,
  Button,
} from "../../components";

const ALTERNATIVES: Array<[string, string]> = [
  ["Thu Apr 30", "2:00 PM · earliest open"],
  ["Fri May 1", "10:00 AM · first morning slot"],
  ["Waitlist tomorrow", "notify if something opens"],
];

export function EmptyPage() {
  return (
    <Page>
      <BookingBody
        chat={
          <ChatCard
            host={<Host blurb="Busy week. I can suggest alternatives or add you to the waitlist." />}
            messages={
              <>
                <Message from="user" time="2:04">
                  tomorrow works?
                </Message>
                <Message from="bot" time="2:04" last>
                  <Token tone="ochre">Nothing open</Token> tomorrow — but I can offer:
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 10 }}>
                    {ALTERNATIVES.map(([t, d], i) => (
                      <div
                        key={i}
                        style={{
                          padding: "10px 12px",
                          borderRadius: 6,
                          border: "1px solid var(--color-line)",
                          background: "var(--color-paper)",
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                        }}
                      >
                        <div style={{ fontWeight: 500, fontSize: 13, letterSpacing: "-0.1px" }}>
                          {t}
                        </div>
                        <div style={{ fontSize: 12, color: "var(--color-ink-3)" }}>{d}</div>
                        <Button size="sm" style={{ marginLeft: "auto" }}>
                          Pick
                        </Button>
                      </div>
                    ))}
                  </div>
                </Message>
              </>
            }
            input={<Input placeholder='"anything this weekend?"' caret />}
            footer="Empty ≠ dead-end"
          />
        }
        right={
          <>
            <WeekHead />
            <Summary
              dot="ochre"
              lead="No openings this week"
              trail="Nearest availability: Thu Apr 30"
            />
            <div style={{ flex: 1, minHeight: 0, display: "flex" }}>
              <Calendar width={880} height={560} dim />
            </div>
          </>
        }
      />
    </Page>
  );
}
