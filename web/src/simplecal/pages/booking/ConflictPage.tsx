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
  Toggle,
  Eyebrow,
} from "../../components";
import type { ProposalSlot } from "../../types";

const SLOTS: ProposalSlot[] = [
  { day: 4, hour: 8, mins: 60, label: "5:00 PM", tone: "coral" },
  {
    day: 4,
    hour: 8,
    mins: 60,
    label: "Your cal",
    tone: "ochre",
    dashed: true,
    label2: "busy",
  },
  { day: 4, hour: 9.1, mins: 50, label: "6:00 PM", tone: "coral" },
  { day: 5, hour: 2, mins: 60, label: "11:00 AM", tone: "coral" },
  { day: 5, hour: 6, mins: 60, label: "3:00 PM", tone: "coral" },
];

export function ConflictPage() {
  return (
    <Page>
      <BookingBody
        chat={
          <ChatCard
            host={<Host blurb="Your calendar is visible — conflicts are flagged inline." />}
            messages={
              <>
                <Message from="bot" time="2:05">
                  <Token tone="ochre">Heads up</Token>: <b>Fri 5:00 PM</b> overlaps an event on
                  your calendar — "Coffee with Lin".
                </Message>
                <Message from="user" time="2:05">
                  ugh. what else?
                </Message>
                <Message from="bot" time="2:05" last>
                  Want <Token tone="slate">Fri 6:00 PM</Token>,{" "}
                  <Token tone="slate">Sat 11:00 AM</Token>, or{" "}
                  <Token tone="slate">Sat 3:00 PM</Token>? All conflict-free.
                </Message>
              </>
            }
            input={<Input placeholder={'"let’s do sat 11"'} caret />}
            footer="Overlay shows your calendar"
          />
        }
        right={
          <>
            <WeekHead
              right={
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <Toggle on />
                    <Eyebrow>Overlay my cal</Eyebrow>
                  </div>
                  <Button variant="ghost" size="sm">
                    ←
                  </Button>
                  <Button variant="ghost" size="sm">
                    →
                  </Button>
                </div>
              }
            />
            <Summary
              dot="ochre"
              lead="1 proposal conflicts with your cal"
              trail="3 remain conflict-free"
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
