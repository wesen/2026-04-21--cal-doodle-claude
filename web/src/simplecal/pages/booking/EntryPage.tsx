import {
  Page,
  BookingBody,
  ChatCard,
  Host,
  Message,
  Chip,
  Input,
  WeekHead,
  Summary,
  Calendar,
} from "../../components";
import { useAppSelector } from "../../store";
import {
  useGetHostQuery,
  useGetProposalsQuery,
} from "../../store/api";

export function EntryPage() {
  const hostSlug = useAppSelector((s) => s.booking.hostSlug);
  const week = useAppSelector((s) => s.booking.week);
  const durationMins = useAppSelector((s) => s.booking.durationMins);

  const hostQ = useGetHostQuery(hostSlug);
  const propQ = useGetProposalsQuery({ hostSlug, week, dur: durationMins });

  const host = hostQ.data;
  const hostMissing = hostQ.error && "status" in hostQ.error && hostQ.error.status === 404;

  const blurb = hostMissing
    ? "Host not found."
    : host?.blurb ?? "Tell me when works in plain english, or pick a slot on the right.";

  const openingsText = propQ.isFetching
    ? "loading openings…"
    : `${propQ.data?.length ?? 0} openings this week`;

  return (
    <Page>
      <BookingBody
        chat={
          <ChatCard
            host={
              <Host
                name={host?.name}
                initial={host?.initial}
                duration={`${durationMins}m`}
                blurb={blurb}
              />
            }
            messages={
              <>
                <Message from="bot" time="now">
                  Hi — when works for you? Plain english is fine.
                </Message>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 14 }}>
                  {["evenings", "weekends", "mornings next week", "tomorrow afternoon"].map((s) => (
                    <Chip key={s}>{s}</Chip>
                  ))}
                </div>
              </>
            }
            input={<Input placeholder='"fri after 5 + sat morning"' caret />}
            footer="⏎ send · ⌘⏎ book highlighted"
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
