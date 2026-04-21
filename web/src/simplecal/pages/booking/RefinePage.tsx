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
import { useAppSelector } from "../../store";
import { useGetProposalsQuery, useGetHostQuery } from "../../store/api";

function inAnyWindow(slot: ProposalSlot, windows: Array<{ days: number[]; startMin: number; endMin: number }>): boolean {
  if (!windows.length) return true;
  const startMin = (slot.hour + 9) * 60;
  return windows.some((w) =>
    w.days.includes(slot.day) && startMin >= w.startMin && startMin < w.endMin,
  );
}

export function RefinePage() {
  const hostSlug = useAppSelector((s) => s.booking.hostSlug);
  const week = useAppSelector((s) => s.booking.week);
  const durationMins = useAppSelector((s) => s.booking.durationMins);
  const parsed = useAppSelector((s) => s.booking.chatParsed);

  const hostQ = useGetHostQuery(hostSlug);
  const propQ = useGetProposalsQuery({ hostSlug, week, dur: durationMins });

  const all = propQ.data ?? [];
  const windows = parsed?.windows ?? [];
  const kept = all.filter((s) => inAnyWindow(s, windows));
  const dropped = all.filter((s) => !inAnyWindow(s, windows));
  const renderSlots: ProposalSlot[] = [
    ...kept.map((s) => ({ ...s, tone: (parsed?.tone ?? "coral") as ProposalSlot["tone"] })),
    ...dropped.map((s) => ({ ...s, ghost: true, dashed: true, label2: "dropped" })),
  ];

  return (
    <Page>
      <BookingBody
        chat={
          <ChatCard
            host={
              <Host
                name={hostQ.data?.name}
                initial={hostQ.data?.initial}
                blurb="Narrowing — dropped slots stay as ghosts."
              />
            }
            messages={
              <>
                <Message from="bot" time="now">
                  Found <b>{all.length} openings</b>.
                </Message>
                <Message from="bot" time="now" last>
                  {windows.length === 0 ? (
                    <>Describe a window in the chat to narrow further.</>
                  ) : (
                    <>Keeping <b>{kept.length}</b> that match your filter.</>
                  )}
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
              dot={parsed?.tone ?? "coral"}
              lead={<>{kept.length} remaining · <span style={{ color: "var(--color-ink-4)" }}>{dropped.length} dropped</span></>}
              trail={
                windows.length === 0 ? (
                  <span>Filter: <Token tone="slate">none yet</Token></span>
                ) : (
                  <span>Filter: <Token tone="slate">{windows.length} window{windows.length === 1 ? "" : "s"}</Token></span>
                )
              }
            />
            <div style={{ flex: 1, minHeight: 0, display: "flex" }}>
              <Calendar width={880} height={560} slots={renderSlots} dim={propQ.isFetching} />
            </div>
          </>
        }
      />
    </Page>
  );
}
