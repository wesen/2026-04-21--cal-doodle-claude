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
} from "../../components";
import { useAppDispatch, useAppSelector, selectSlot } from "../../store";
import { useGetProposalsQuery } from "../../store/api";

export function ProposalsPage() {
  const dispatch = useAppDispatch();
  const hostSlug = useAppSelector((s) => s.booking.hostSlug);
  const week = useAppSelector((s) => s.booking.week);
  const durationMins = useAppSelector((s) => s.booking.durationMins);

  const { data: slots, isFetching, error } = useGetProposalsQuery({
    hostSlug,
    week,
    dur: durationMins,
  });

  const dot: "coral" | "ochre" | "slate" = error ? "ochre" : isFetching ? "slate" : "coral";
  const lead = error
    ? <span>API unreachable — serving an empty grid</span>
    : isFetching
      ? <span>Loading proposals…</span>
      : (
        <span>
          {slots?.length ?? 0} proposals ·{" "}
          <Token tone="coral" plain>tap to select</Token>
        </span>
      );

  return (
    <Page>
      <BookingBody
        chat={
          <ChatCard
            host={<Host blurb="Four openings match. Tap one, or narrow further." />}
            messages={
              <>
                <Message from="user" time="2:04">
                  Free <Token tone="coral">fridays after 5</Token> and{" "}
                  <Token tone="coral">saturdays before dinner</Token>.
                </Message>
                <Message from="bot" time="2:04" last>
                  Reading as <Token tone="slate">Fri ≥ 17:00</Token> and{" "}
                  <Token tone="slate">Sat &lt; 18:00</Token>. Found{" "}
                  <b>{slots?.length ?? 0} openings</b> — highlighted on the grid.
                </Message>
                <div style={{ marginTop: 10 }}>
                  <Eyebrow tone={error ? "ochre" : "moss"}>
                    {error ? "backend offline" : "live · /api/availability"}
                  </Eyebrow>
                </div>
              </>
            }
            input={<Input placeholder='"any earlier?"' caret />}
            footer="⏎ send · ⌘⏎ book highlighted"
          />
        }
        right={
          <>
            <WeekHead />
            <Summary
              dot={dot}
              lead={lead}
              trail={error ? String(error) : `host=${hostSlug} · week=${week} · dur=${durationMins}`}
            />
            <div style={{ flex: 1, minHeight: 0, display: "flex" }}>
              <Calendar
                width={880}
                height={560}
                slots={slots ?? []}
                dim={isFetching}
                onSlotClick={(slot) => dispatch(selectSlot(slot))}
              />
            </div>
          </>
        }
      />
    </Page>
  );
}
