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
  Eyebrow,
  PulseDots,
} from "../../components";

export function ParsingPage() {
  return (
    <Page>
      <BookingBody
        chat={
          <ChatCard
            host={<Host blurb="Tell me when works in plain english, or pick a slot on the right." />}
            messages={
              <>
                <Message from="user" time="2:04">
                  free fridays after 5 and saturdays before dinner
                </Message>
                <Message from="bot" time="2:04">
                  Reading as <Token tone="slate">Fri ≥ 17:00</Token> and{" "}
                  <Token tone="slate">Sat &lt; 18:00</Token> …
                </Message>
                <div style={{ display: "flex", alignItems: "center", gap: 8, paddingTop: 4 }}>
                  <PulseDots />
                  <Eyebrow>Scanning calendar</Eyebrow>
                </div>
              </>
            }
            input={<Input placeholder="" caret />}
            footer="⏎ send · ⌘⏎ book highlighted"
          />
        }
        right={
          <>
            <WeekHead />
            <Summary
              dot="slate"
              lead="Parsing your request…"
              trail="Matching against open times"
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
