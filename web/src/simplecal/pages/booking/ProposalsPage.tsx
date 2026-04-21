import {
  Page,
  BookingBody,
  LiveChatCard,
  Token,
  WeekHead,
  Summary,
  Calendar,
  Eyebrow,
} from "../../components";
import type { ProposalSlot } from "../../types";
import { useAppDispatch, useAppSelector, selectSlot } from "../../store";
import { useGetProposalsQuery } from "../../store/api";

function slotInAnyWindow(
  slot: ProposalSlot,
  windows: Array<{ days: number[]; startMin: number; endMin: number }>,
): boolean {
  if (!windows.length) return false;
  const startMin = (slot.hour + 9) * 60;
  return windows.some(
    (w) => w.days.includes(slot.day) && startMin >= w.startMin && startMin < w.endMin,
  );
}

export function ProposalsPage() {
  const dispatch = useAppDispatch();
  const hostSlug = useAppSelector((s) => s.booking.hostSlug);
  const week = useAppSelector((s) => s.booking.week);
  const durationMins = useAppSelector((s) => s.booking.durationMins);
  const parsed = useAppSelector((s) => s.booking.chatParsed);

  const { data: slots, isFetching, error } = useGetProposalsQuery({
    hostSlug,
    week,
    dur: durationMins,
  });

  const dot: "coral" | "ochre" | "slate" | "moss" = error
    ? "ochre"
    : isFetching
      ? "slate"
      : parsed && parsed.windows.length > 0
        ? (parsed.tone ?? "moss")
        : "coral";

  const windows = parsed?.windows ?? [];
  const matches = (slots ?? []).filter((s) => slotInAnyWindow(s, windows));
  const highlighted = matches.length;

  const lead = error ? (
    <span>API unreachable — serving an empty grid</span>
  ) : isFetching ? (
    <span>Loading proposals…</span>
  ) : windows.length > 0 ? (
    <span>
      {highlighted} match your filter ·{" "}
      <Token tone="slate" plain>{windows.length} window{windows.length === 1 ? "" : "s"}</Token>
    </span>
  ) : (
    <span>
      {slots?.length ?? 0} proposals ·{" "}
      <Token tone="coral" plain>tap to select</Token>
    </span>
  );

  const displaySlots: ProposalSlot[] = (slots ?? []).map((s) => {
    if (!windows.length) return s;
    if (slotInAnyWindow(s, windows)) {
      return { ...s, tone: (parsed?.tone ?? "coral") as ProposalSlot["tone"] };
    }
    return { ...s, ghost: true, tone: null };
  });

  return (
    <Page>
      <BookingBody
        chat={
          <LiveChatCard
            emptyHint="Tap a slot on the right, or narrow with chat."
            placeholder='"any earlier?"'
            footer="⏎ send · click a slot to hold"
          />
        }
        right={
          <>
            <WeekHead />
            <Summary
              dot={dot}
              lead={lead}
              trail={
                error
                  ? String(error)
                  : windows.length > 0
                    ? `parsed from chat · ${windows.length} window(s)`
                    : `host=${hostSlug} · week=${week} · dur=${durationMins}`
              }
            />
            <div style={{ flex: 1, minHeight: 0, display: "flex" }}>
              <Calendar
                width={880}
                height={560}
                slots={displaySlots}
                dim={isFetching}
                onSlotClick={(slot) => dispatch(selectSlot(slot))}
              />
            </div>
            {parsed?.note && (
              <Eyebrow tone={parsed.tone ?? "slate"}>{parsed.note}</Eyebrow>
            )}
          </>
        }
      />
    </Page>
  );
}
