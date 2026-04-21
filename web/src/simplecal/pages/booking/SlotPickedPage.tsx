import { useEffect, useState } from "react";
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
  Eyebrow,
} from "../../components";
import type { ProposalSlot } from "../../types";
import {
  useAppDispatch,
  useAppSelector,
  holdAcquired,
  holdCleared,
  selectSlot,
  setStage,
} from "../../store";
import {
  useGetHostQuery,
  useGetProposalsQuery,
  useHoldSlotMutation,
} from "../../store/api";

function formatLongDate(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function formatTimeRange(startIso?: string, endIso?: string): string {
  if (!startIso || !endIso) return "—";
  const opts: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };
  return `${new Date(startIso).toLocaleTimeString(undefined, opts)} – ${new Date(endIso).toLocaleTimeString(undefined, opts)}`;
}

function useCountdown(expiresAt: string | null | undefined): string {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!expiresAt) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [expiresAt]);
  if (!expiresAt) return "—";
  const ms = new Date(expiresAt).getTime() - now;
  if (ms <= 0) return "00:00";
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function SlotPickedPage() {
  const dispatch = useAppDispatch();
  const hostSlug = useAppSelector((s) => s.booking.hostSlug);
  const week = useAppSelector((s) => s.booking.week);
  const durationMins = useAppSelector((s) => s.booking.durationMins);
  const selectedSlot = useAppSelector((s) => s.booking.selectedSlot);
  const activeHold = useAppSelector((s) => s.booking.activeHold);

  const hostQ = useGetHostQuery(hostSlug);
  const propQ = useGetProposalsQuery({ hostSlug, week, dur: durationMins });
  const [holdSlot, holdState] = useHoldSlotMutation();

  useEffect(() => {
    if (!selectedSlot?.startUtc) return;
    if (activeHold) return;
    if (holdState.isLoading) return;
    (async () => {
      try {
        const res = await holdSlot({
          hostSlug,
          startIso: selectedSlot.startUtc!,
          durationMins: selectedSlot.mins,
        }).unwrap();
        dispatch(holdAcquired(res));
      } catch (err: unknown) {
        if (typeof err === "object" && err && "status" in err && (err as { status?: number }).status === 409) {
          dispatch(setStage("conflict"));
        }
      }
    })();
  }, [selectedSlot, activeHold, holdState.isLoading, holdSlot, hostSlug, dispatch]);

  const countdown = useCountdown(activeHold?.expiresAt);

  const displaySlots: ProposalSlot[] = (propQ.data ?? []).map((s) => {
    if (selectedSlot && s.startUtc === selectedSlot.startUtc) {
      return { ...s, selected: true, label2: "selected" };
    }
    return { ...s, ghost: true, tone: null };
  });

  const hold409 = holdState.error && "status" in holdState.error && holdState.error.status === 409;

  if (!selectedSlot) {
    return (
      <Page>
        <BookingBody
          chat={
            <ChatCard
              host={<Host name={hostQ.data?.name} initial={hostQ.data?.initial} blurb="Pick a slot first — head back to proposals." />}
              messages={
                <Message from="bot" time="now" last>
                  Nothing selected. Tap a proposal on the calendar.
                </Message>
              }
              input={null}
            />
          }
          right={
            <>
              <WeekHead />
              <Summary dot="slate" lead="No slot selected" trail="Switch to Proposals" />
              <div style={{ flex: 1, minHeight: 0, display: "flex" }}>
                <Calendar width={880} height={560} slots={propQ.data ?? []} dim={propQ.isFetching} />
              </div>
              <FooterStrip
                fields={[]}
                actions={
                  <Button onClick={() => dispatch(setStage("proposals"))}>
                    Back to proposals
                  </Button>
                }
              />
            </>
          }
        />
      </Page>
    );
  }

  return (
    <Page>
      <BookingBody
        chat={
          <ChatCard
            host={
              <Host
                name={hostQ.data?.name}
                initial={hostQ.data?.initial}
                duration={`${durationMins}m`}
                blurb={
                  activeHold
                    ? `${formatTimeRange(activeHold.startUtc, activeHold.endUtc)} is yours for the next ${countdown}.`
                    : "Holding your slot…"
                }
              />
            }
            messages={
              <>
                <Message from="user" time="now">
                  Selected <Token tone="coral">{selectedSlot.label}</Token>.
                </Message>
                <Message from="bot" time="now" last>
                  {holdState.isLoading ? (
                    <>Holding <Token tone="slate">{selectedSlot.label}</Token>…</>
                  ) : hold409 ? (
                    <><Token tone="ochre">That slot just got taken.</Token> Try another.</>
                  ) : activeHold ? (
                    <>Got it — <Token tone="moss">{formatTimeRange(activeHold.startUtc, activeHold.endUtc)}</Token> is held. Confirm below?</>
                  ) : (
                    <>Preparing hold…</>
                  )}
                </Message>
                {hold409 && (
                  <div style={{ marginTop: 10 }}>
                    <Eyebrow tone="ochre">409 conflict — slot already booked</Eyebrow>
                  </div>
                )}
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
              dot={activeHold ? "moss" : holdState.isLoading ? "slate" : hold409 ? "ochre" : "coral"}
              lead={
                <span>
                  {activeHold ? "1 held" : holdState.isLoading ? "Holding…" : hold409 ? "Conflict" : "Selected"} ·{" "}
                  <Token tone={activeHold ? "moss" : hold409 ? "ochre" : "coral"} plain>
                    {selectedSlot.label}
                  </Token>
                </span>
              }
              trail="Other proposals dimmed — click to switch"
            />
            <div style={{ flex: 1, minHeight: 0, display: "flex" }}>
              <Calendar width={880} height={560} slots={displaySlots} dim={propQ.isFetching} />
            </div>
            <FooterStrip
              fields={[
                {
                  label: "Selected",
                  display: true,
                  value: formatLongDate(selectedSlot.startUtc),
                  sub: (
                    <>
                      <Token tone={activeHold ? "moss" : "coral"}>
                        {formatTimeRange(selectedSlot.startUtc, selectedSlot.endUtc)}
                      </Token>{" "}
                      · {hostQ.data?.timezone ?? "Pacific"}
                    </>
                  ),
                },
                { label: "Duration", value: `${durationMins} minutes` },
                {
                  label: "Hold",
                  value: (
                    <>
                      {activeHold ? "Locked " : holdState.isLoading ? "Holding " : hold409 ? "Failed " : "—"}
                      {(activeHold || holdState.isLoading) && (
                        <Token tone={activeHold ? "ochre" : "slate"} plain>
                          {activeHold ? countdown : "…"}
                        </Token>
                      )}
                    </>
                  ),
                },
              ]}
              actions={
                <>
                  <Button
                    onClick={() => {
                      dispatch(holdCleared());
                      dispatch(selectSlot(null));
                      dispatch(setStage("proposals"));
                    }}
                  >
                    Back
                  </Button>
                  <Button
                    variant="primary"
                    size="lg"
                    disabled={!activeHold}
                    onClick={() => dispatch(setStage("details"))}
                  >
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
