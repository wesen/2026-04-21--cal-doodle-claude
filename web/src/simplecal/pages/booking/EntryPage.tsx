import {
  Page,
  BookingBody,
  LiveChatCard,
  WeekHead,
  Summary,
  Calendar,
} from "../../components";
import { useAppSelector } from "../../store";
import { useGetProposalsQuery } from "../../store/api";

export function EntryPage() {
  const hostSlug = useAppSelector((s) => s.booking.hostSlug);
  const week = useAppSelector((s) => s.booking.week);
  const durationMins = useAppSelector((s) => s.booking.durationMins);

  const propQ = useGetProposalsQuery({ hostSlug, week, dur: durationMins });

  const openingsText = propQ.isFetching
    ? "loading openings…"
    : `${propQ.data?.length ?? 0} openings this week`;

  return (
    <Page>
      <BookingBody
        chat={
          <LiveChatCard
            emptyHint="Hi — when works for you? Plain english is fine."
            placeholder='"fri after 5 + sat morning"'
            footer="⏎ send · ⌘⏎ send"
          />
        }
        right={
          <>
            <WeekHead />
            <Summary
              lead="Nothing booked yet — pick or describe"
              trail={openingsText}
            />
            <div style={{ flex: 1, minHeight: 0, display: "flex" }}>
              <Calendar
                width={880}
                height={560}
                slots={propQ.data ?? []}
                dim={propQ.isFetching}
              />
            </div>
          </>
        }
      />
    </Page>
  );
}
