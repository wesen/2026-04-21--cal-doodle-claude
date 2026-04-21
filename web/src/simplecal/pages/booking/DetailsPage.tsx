import { useEffect, useState } from "react";
import {
  Page,
  BookingBody,
  ChatCard,
  Host,
  Message,
  Token,
  SectionHead,
  Field,
  Button,
  Card,
  Eyebrow,
} from "../../components";
import {
  bookingConfirmed,
  holdCleared,
  setStage,
  useAppDispatch,
  useAppSelector,
} from "../../store";
import {
  useConfirmBookingMutation,
  useGetHostQuery,
} from "../../store/api";

function useHoldCountdown(expiresAt: string | null | undefined): string {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!expiresAt) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [expiresAt]);
  if (!expiresAt) return "—";
  const ms = Math.max(0, new Date(expiresAt).getTime() - now);
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function DetailsPage() {
  const dispatch = useAppDispatch();
  const hostSlug = useAppSelector((s) => s.booking.hostSlug);
  const activeHold = useAppSelector((s) => s.booking.activeHold);

  const hostQ = useGetHostQuery(hostSlug);
  const [confirmBooking, confirmState] = useConfirmBookingMutation();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const countdown = useHoldCountdown(activeHold?.expiresAt);
  const expired = !activeHold ||
    (activeHold && new Date(activeHold.expiresAt).getTime() <= Date.now());

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!activeHold) {
      setFormError("No active hold. Pick a slot first.");
      return;
    }
    if (!name.trim() || !email.trim()) {
      setFormError("Name and email are required.");
      return;
    }
    try {
      const booking = await confirmBooking({
        holdId: activeHold.holdId,
        name: name.trim(),
        email: email.trim(),
        notes: notes.trim() || undefined,
      }).unwrap();
      dispatch(bookingConfirmed(booking));
    } catch (err: unknown) {
      const status = (err as { status?: number }).status;
      if (status === 404) setFormError("Hold not found — it may have expired.");
      else if (status === 410) setFormError("Hold expired — please pick a new slot.");
      else if (status === 409) setFormError("Slot was booked by someone else. Try a different one.");
      else setFormError(`Booking failed (${status ?? "network"}).`);
    }
  }

  if (!activeHold) {
    return (
      <Page>
        <BookingBody
          chat={
            <ChatCard
              host={
                <Host
                  name={hostQ.data?.name}
                  initial={hostQ.data?.initial}
                  blurb="Pick a slot first."
                />
              }
              messages={
                <Message from="bot" time="now" last>
                  No hold yet — head back and choose a time.
                </Message>
              }
              input={null}
            />
          }
          right={
            <>
              <SectionHead eyebrow="Step 2 of 2" title="Share a few details" />
              <Card>
                <Eyebrow tone="ochre">No active hold</Eyebrow>
                <div style={{ fontSize: 14, marginTop: 8 }}>
                  Please pick a slot before filling this out.
                </div>
              </Card>
              <div style={{ marginTop: "auto", display: "flex", gap: 8 }}>
                <Button onClick={() => dispatch(setStage("proposals"))}>
                  Back to proposals
                </Button>
              </div>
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
                blurb="Just a couple details and you're done."
              />
            }
            messages={
              <>
                <Message from="bot" time="now" last>
                  Your hold is{" "}
                  <Token tone="moss">
                    {new Date(activeHold.startUtc).toLocaleString(undefined, {
                      weekday: "short",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </Token>
                  . Share a few details on the right.
                </Message>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "14px 16px",
                    marginTop: 12,
                    border: "1px solid var(--color-line)",
                    borderRadius: 6,
                    background: "var(--color-paper)",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: 22,
                      color: expired ? "var(--tone-ochre)" : "var(--color-ink-2)",
                      letterSpacing: 1,
                    }}
                  >
                    {countdown}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--color-ink-2)", letterSpacing: "-0.1px" }}>
                    {expired
                      ? "hold expired — pick a new slot"
                      : "left to finish — confirm before the timer runs out."}
                  </div>
                </div>
              </>
            }
            input={null}
          />
        }
        right={
          <form
            onSubmit={onSubmit}
            style={{ display: "flex", flexDirection: "column", height: "100%" }}
          >
            <SectionHead eyebrow="Step 2 of 2" title="Share a few details" />
            <Card>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <Field
                  label="Your name"
                  value={name}
                  onChange={setName}
                  placeholder="Marta Reyes"
                  required
                />
                <Field
                  label="Email"
                  type="email"
                  value={email}
                  onChange={setEmail}
                  placeholder="you@studio.co"
                  mono
                  required
                />
                <Field
                  label="What's this about?"
                  value={notes}
                  onChange={setNotes}
                  placeholder="Optional — a quick agenda helps"
                  textarea
                  style={{ gridColumn: "span 2" }}
                />
              </div>
            </Card>
            {formError && (
              <div
                style={{
                  marginTop: 12,
                  padding: "8px 12px",
                  background: "color-mix(in oklab, var(--tone-ochre) 15%, var(--color-paper))",
                  color: "var(--color-ink)",
                  border: "1px solid var(--tone-ochre)",
                  borderRadius: 6,
                  fontSize: 12,
                }}
              >
                {formError}
              </div>
            )}
            <div
              style={{
                marginTop: "auto",
                display: "flex",
                gap: 8,
                alignItems: "center",
                paddingTop: 20,
              }}
            >
              <div style={{ fontSize: 12, color: "var(--color-ink-3)", marginRight: "auto" }}>
                By continuing you agree to the host's booking policy.
              </div>
              <Button
                type="button"
                onClick={() => {
                  dispatch(holdCleared());
                  dispatch(setStage("slotPicked"));
                }}
              >
                Back
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={confirmState.isLoading || expired}
              >
                {confirmState.isLoading ? "Confirming…" : "Confirm booking →"}
              </Button>
            </div>
          </form>
        }
      />
    </Page>
  );
}
