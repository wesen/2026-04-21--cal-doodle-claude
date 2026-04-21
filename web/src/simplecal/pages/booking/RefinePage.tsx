import {
  Page,
  BookingBody,
  LiveChatCard,
  Token,
  WeekHead,
  Summary,
  Calendar,
} from "../../components";
import type { ProposalSlot } from "../../types";
import { useAppSelector } from "../../store";
import { useGetProposalsQuery } from "../../store/api";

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
          <LiveChatCard
            emptyHint={
              windows.length === 0
                ? `Found ${all.length} openings. Narrow with a constraint in plain English.`
                : `Keeping ${kept.length} matching your filter. Adjust or ask for alternatives.`
            }
            placeholder='"make it 15 min instead"'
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
