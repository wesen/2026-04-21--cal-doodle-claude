import { useEffect } from "react";
import {
  Phone,
  MobileBar,
  Button,
  Eyebrow,
  Token,
} from "../../components";
import {
  bookingConfirmed,
  reset,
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

export function MobileConfirmedPage() {
  const dispatch = useAppDispatch();
  const hostSlug = useAppSelector((s) => s.booking.hostSlug);
  const sliceBooking = useAppSelector((s) => s.booking.lastBooking);
  const hostQ = useGetHostQuery(hostSlug);

  useEffect(() => {
    if (sliceBooking) return;
    const stored = loadStored();
    if (stored) dispatch(bookingConfirmed(stored));
  }, [sliceBooking, dispatch]);

  const booking = sliceBooking ?? loadStored();

  if (!booking) {
    return (
      <Phone>
        <MobileBar leading={<Button size="sm" variant="ghost">←</Button>} />
        <div style={{ padding: 20, flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>
          <Eyebrow tone="slate">Nothing to confirm</Eyebrow>
          <div style={{ fontSize: 14, color: "var(--color-ink-2)" }}>
            No booking on file. Start a new one.
          </div>
          <Button variant="primary" full size="lg" onClick={() => dispatch(reset())}>
            Start over
          </Button>
        </div>
      </Phone>
    );
  }

  return (
    <Phone>
      <MobileBar leading={<Button size="sm" variant="ghost">✕</Button>} />
      <div
        style={{
          padding: "20px 20px 10px",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        <div>
          <Eyebrow tone="moss">Confirmed</Eyebrow>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 32,
              fontWeight: 400,
              letterSpacing: "-1px",
              lineHeight: 1.05,
              marginTop: 6,
            }}
          >
            {formatDateLong(booking.startUtc)}
          </div>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 22,
              fontWeight: 400,
              letterSpacing: "-0.6px",
              color: "var(--color-ink-2)",
              marginTop: 8,
            }}
          >
            <Token tone="moss">
              {formatTimeRange(booking.startUtc, booking.endUtc)}
            </Token>
          </div>
        </div>

        <div
          style={{
            background: "var(--color-card)",
            border: "1px solid var(--color-line)",
            borderRadius: 8,
            boxShadow: "var(--shadow-card)",
            padding: 16,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          {([
            ["With", hostQ.data?.name ?? "—"],
            ["You", booking.name],
            ["Email", booking.email, true],
            ["TZ", hostQ.data?.timezone ?? "UTC"],
          ] as Array<[string, string, boolean?]>).map(([k, v, mono], i) => (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 10,
                paddingBottom: i < 3 ? 10 : 0,
                borderBottom: i < 3 ? "1px solid var(--color-line-2)" : "none",
              }}
            >
              <Eyebrow>{k}</Eyebrow>
              <div
                style={{
                  fontSize: 13,
                  fontFamily: mono ? "var(--font-mono)" : "var(--font-sans)",
                  letterSpacing: "-0.1px",
                }}
              >
                {v}
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: "auto" }}>
          <Button
            variant="primary"
            full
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
        </div>
      </div>
    </Phone>
  );
}
