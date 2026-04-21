import { useEffect } from "react";
import {
  Page,
  Stage,
  CenterCard,
  Eyebrow,
  Token,
  Button,
} from "../../components";
import {
  bookingConfirmed,
  reset,
  setStage,
  useAppDispatch,
  useAppSelector,
} from "../../store";
import { useGetHostQuery } from "../../store/api";
import type { Booking } from "../../store/api/bookingApi";

const STORAGE_KEY = "simplecal.lastBooking";

function loadStored(): Booking | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Booking;
  } catch {
    return null;
  }
}

function formatDateLong(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function formatTimeRange(startIso: string, endIso: string): string {
  const opts: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };
  return `${new Date(startIso).toLocaleTimeString(undefined, opts)} – ${new Date(endIso).toLocaleTimeString(undefined, opts)}`;
}

export function ConfirmedPage() {
  const dispatch = useAppDispatch();
  const hostSlug = useAppSelector((s) => s.booking.hostSlug);
  const sliceBooking = useAppSelector((s) => s.booking.lastBooking);
  const hostQ = useGetHostQuery(hostSlug);

  useEffect(() => {
    if (sliceBooking) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(sliceBooking));
      } catch {
        // ignore quota / private mode errors
      }
      return;
    }
    const stored = loadStored();
    if (stored) dispatch(bookingConfirmed(stored));
  }, [sliceBooking, dispatch]);

  const booking = sliceBooking ?? loadStored();

  if (!booking) {
    return (
      <Page>
        <Stage>
          <CenterCard width={560}>
            <Eyebrow tone="slate">Nothing to confirm</Eyebrow>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 32,
                fontWeight: 400,
                letterSpacing: "-1px",
                lineHeight: 1.05,
                marginTop: 10,
              }}
            >
              No booking on file.
            </div>
            <div style={{ color: "var(--color-ink-2)", marginTop: 10, fontSize: 14 }}>
              Head back to start a new booking.
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 24 }}>
              <Button
                variant="primary"
                size="lg"
                onClick={() => dispatch(setStage("entry"))}
              >
                Start over
              </Button>
            </div>
          </CenterCard>
        </Stage>
      </Page>
    );
  }

  const hostName = hostQ.data?.name ?? "Host";
  const timezone = hostQ.data?.timezone ?? "UTC";

  return (
    <Page>
      <Stage>
        <CenterCard width={560}>
          <Eyebrow tone="moss">Confirmed</Eyebrow>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 42,
              fontWeight: 400,
              letterSpacing: "-1.4px",
              lineHeight: 1.05,
              marginTop: 10,
            }}
          >
            {formatDateLong(booking.startUtc)}
          </div>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 28,
              fontWeight: 400,
              letterSpacing: "-0.8px",
              color: "var(--color-ink-2)",
              marginTop: 4,
            }}
          >
            <Token tone="moss">{formatTimeRange(booking.startUtc, booking.endUtc)}</Token>
          </div>
          <div style={{ height: 1, background: "var(--color-line)", margin: "28px 0" }} />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              rowGap: 14,
              columnGap: 20,
            }}
          >
            {[
              ["With", hostName],
              ["You", booking.name],
              [
                "Email",
                <span
                  key="email"
                  style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}
                >
                  {booking.email}
                </span>,
              ],
              ["Timezone", timezone],
            ].map(([k, v], i) => (
              <div key={i}>
                <Eyebrow>{k as string}</Eyebrow>
                <div style={{ fontSize: 14, marginTop: 4, letterSpacing: "-0.1px" }}>
                  {v}
                </div>
              </div>
            ))}
          </div>
          {booking.notes && (
            <div style={{ marginTop: 20 }}>
              <Eyebrow>Notes</Eyebrow>
              <div style={{ fontSize: 13, marginTop: 4, color: "var(--color-ink-2)" }}>
                {booking.notes}
              </div>
            </div>
          )}
          <div
            style={{
              display: "flex",
              gap: 8,
              marginTop: 28,
              flexWrap: "wrap",
            }}
          >
            <Button
              variant="primary"
              size="lg"
              onClick={() => {
                try {
                  localStorage.removeItem(STORAGE_KEY);
                } catch {
                  // ignore
                }
                dispatch(reset());
              }}
            >
              Book another
            </Button>
            <Button
              size="lg"
              onClick={() => {
                navigator.clipboard?.writeText(
                  `${formatDateLong(booking.startUtc)} ${formatTimeRange(booking.startUtc, booking.endUtc)} with ${hostName}`,
                );
              }}
            >
              Copy summary
            </Button>
          </div>
          <div style={{ marginTop: 20, fontSize: 12, color: "var(--color-ink-3)" }}>
            A confirmation has been sent to{" "}
            <span style={{ fontFamily: "var(--font-mono)" }}>{booking.email}</span>.
          </div>
        </CenterCard>
      </Stage>
    </Page>
  );
}
