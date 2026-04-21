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
  FooterStrip,
  Button,
} from "../../components";
import { DEFAULT_PROPOSALS } from "../../data/fixtures";

export function SlotPickedPage() {
  const slots = DEFAULT_PROPOSALS.map((s, i) =>
    i === 0
      ? { ...s, selected: true, label2: "selected" }
      : { ...s, ghost: true, tone: null },
  );
  return (
    <Page>
      <BookingBody
        chat={
          <ChatCard
            host={<Host blurb="Friday 5:00 PM is yours for the next 10 minutes." />}
            messages={
              <>
                <Message from="user" time="2:04">
                  Free <Token tone="coral">fridays after 5</Token> and{" "}
                  <Token tone="coral">saturdays before dinner</Token>.
                </Message>
                <Message from="bot" time="2:04">
                  Found <b>4 openings</b>.
                </Message>
                <Message from="user" time="2:05">
                  fri 5 pls
                </Message>
                <Message from="bot" time="2:05" last>
                  Got it — <Token tone="moss">Fri 5:00–5:30 PM</Token> is held. Confirm below?
                </Message>
              </>
            }
            input={<Input placeholder='"actually let me think"' />}
            footer="⏎ send · ⌘⏎ confirm"
          />
        }
        right={
          <>
            <WeekHead />
            <Summary
              dot="moss"
              lead={
                <span>
                  1 held ·{" "}
                  <Token tone="moss" plain>
                    Fri 5:00 PM
                  </Token>
                </span>
              }
              trail="Other proposals dimmed — click to switch"
            />
            <div style={{ flex: 1, minHeight: 0, display: "flex" }}>
              <Calendar width={880} height={560} slots={slots} />
            </div>
            <FooterStrip
              fields={[
                {
                  label: "Selected",
                  display: true,
                  value: "Friday, April 24",
                  sub: (
                    <>
                      <Token tone="moss">5:00 – 5:30 PM</Token> · Pacific · Zoom
                    </>
                  ),
                },
                { label: "Duration", value: "30 minutes" },
                {
                  label: "Hold",
                  value: (
                    <>
                      Locked <Token tone="ochre" plain>10:00</Token>
                    </>
                  ),
                },
              ]}
              actions={
                <>
                  <Button>Back</Button>
                  <Button variant="primary" size="lg">
                    Continue →
                  </Button>
                </>
              }
            />
          </>
        }
      />
    </Page>
  );
}
