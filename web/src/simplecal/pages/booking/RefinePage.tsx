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
} from "../../components";
import type { ProposalSlot } from "../../types";

const SLOTS: ProposalSlot[] = [
  { day: 4, hour: 8, mins: 60, label: "5:00 PM", ghost: true, dashed: true, label2: "dropped" },
  { day: 4, hour: 9.1, mins: 50, label: "6:00 PM", ghost: true, dashed: true, label2: "dropped" },
  { day: 5, hour: 2, mins: 60, label: "11:00 AM", tone: "coral" },
  { day: 5, hour: 6, mins: 60, label: "3:00 PM", tone: "coral", ghost: true, dashed: true, label2: "dropped" },
  { day: 5, hour: 0, mins: 60, label: "9:00 AM", tone: "coral" },
  { day: 5, hour: 1, mins: 60, label: "10:00 AM", tone: "coral" },
];

export function RefinePage() {
  return (
    <Page>
      <BookingBody
        chat={
          <ChatCard
            host={<Host blurb="Narrowing — dropped slots stay as ghosts." />}
            messages={
              <>
                <Message from="bot" time="2:04">
                  Found <b>4 openings</b> Fri &amp; Sat.
                </Message>
                <Message from="user" time="2:05">
                  sat morning preferred
                </Message>
                <Message from="bot" time="2:05" last>
                  Narrowing to <Token tone="slate">Sat 09:00–12:00</Token>. <b>3 left.</b>
                </Message>
              </>
            }
            input={<Input placeholder='"make it 15 min instead"' caret />}
            footer="Follow-ups keep context — never restart"
          />
        }
        right={
          <>
            <WeekHead />
            <Summary
              dot="coral"
              lead={<>3 remaining · <span style={{ color: "var(--color-ink-4)" }}>3 dropped</span></>}
              trail={<span>Filter: <Token tone="slate">Sat 09–12</Token></span>}
            />
            <div style={{ flex: 1, minHeight: 0, display: "flex" }}>
              <Calendar width={880} height={560} slots={SLOTS} />
            </div>
          </>
        }
      />
    </Page>
  );
}
