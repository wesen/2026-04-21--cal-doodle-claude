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
} from "../../components";
import { useAppDispatch, useAppSelector, setStage, setWeek } from "../../store";
import { useGetProposalsQuery, useGetHostQuery } from "../../store/api";

function nextIsoWeek(week: string): string {
  const m = /^(\d{4})-W(\d{2})$/.exec(week);
  if (!m) return week;
  const y = parseInt(m[1], 10);
  const w = parseInt(m[2], 10);
  if (w >= 52) return `${y + 1}-W01`;
  return `${y}-W${String(w + 1).padStart(2, "0")}`;
}

export function EmptyPage() {
  const dispatch = useAppDispatch();
  const hostSlug = useAppSelector((s) => s.booking.hostSlug);
  const week = useAppSelector((s) => s.booking.week);
  const durationMins = useAppSelector((s) => s.booking.durationMins);

  const hostQ = useGetHostQuery(hostSlug);
  const propQ = useGetProposalsQuery({ hostSlug, week, dur: durationMins });

  const count = propQ.data?.length ?? 0;
  return (
    <Page>
      <BookingBody
        chat={
          <ChatCard
            host={
              <Host
                name={hostQ.data?.name}
                initial={hostQ.data?.initial}
                blurb="Busy week — try a different week or widen the filter."
              />
            }
            messages={
              <>
                <Message from="user" time="now">
                  What's open?
                </Message>
                <Message from="bot" time="now" last>
                  <Token tone="ochre">Nothing open</Token> for <b>{week}</b> with a{" "}
                  {durationMins}-min slot. Try:
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 10 }}>
                    <div
                      style={{
                        padding: "10px 12px",
                        borderRadius: 6,
                        border: "1px solid var(--color-line)",
                        background: "var(--color-paper)",
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <div style={{ fontWeight: 500, fontSize: 13 }}>Next week</div>
                      <div style={{ fontSize: 12, color: "var(--color-ink-3)" }}>
                        {nextIsoWeek(week)}
                      </div>
                      <Button
                        size="sm"
                        style={{ marginLeft: "auto" }}
                        onClick={() => dispatch(setWeek(nextIsoWeek(week)))}
                      >
                        Jump
                      </Button>
                    </div>
                    <div
                      style={{
                        padding: "10px 12px",
                        borderRadius: 6,
                        border: "1px solid var(--color-line)",
                        background: "var(--color-paper)",
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <div style={{ fontWeight: 500, fontSize: 13 }}>Describe availability</div>
                      <div style={{ fontSize: 12, color: "var(--color-ink-3)" }}>
                        use chat to broaden the window
                      </div>
                      <Button
                        size="sm"
                        style={{ marginLeft: "auto" }}
                        onClick={() => dispatch(setStage("entry"))}
                      >
                        Entry
                      </Button>
                    </div>
                  </div>
                </Message>
              </>
            }
            input={<Input placeholder='"anything next week?"' caret />}
            footer="Empty ≠ dead-end"
          />
        }
        right={
          <>
            <WeekHead />
            <Summary
              dot={count === 0 ? "ochre" : "coral"}
              lead={count === 0 ? `No openings in ${week}` : `${count} openings in ${week}`}
              trail={count === 0 ? "Try a different week" : "Widen further via chat"}
            />
            <div style={{ flex: 1, minHeight: 0, display: "flex" }}>
              <Calendar width={880} height={560} slots={propQ.data ?? []} dim />
            </div>
          </>
        }
      />
    </Page>
  );
}
