import {
  Phone,
  MobileBar,
  BottomNav,
  Button,
  Duration,
  Eyebrow,
  Calendar,
  ChatInput,
} from "../../components";
import type { CalendarDay } from "../../types";
import { useAppDispatch, useAppSelector, selectSlot, setChatDraft } from "../../store";
import { useGetHostQuery, useGetProposalsQuery } from "../../store/api";
import { useChatStream } from "../../store/useChatStream";

const DAYS: CalendarDay[] = [
  { name: "M", date: 20 },
  { name: "T", date: 21 },
  { name: "W", date: 22 },
  { name: "T", date: 23 },
  { name: "F", date: 24 },
  { name: "S", date: 25 },
  { name: "S", date: 26 },
];
const HOURS = ["9A", "11", "1P", "3", "5"];

export function MobileBookingPage() {
  const dispatch = useAppDispatch();
  const hostSlug = useAppSelector((s) => s.booking.hostSlug);
  const week = useAppSelector((s) => s.booking.week);
  const durationMins = useAppSelector((s) => s.booking.durationMins);
  const chatDraft = useAppSelector((s) => s.booking.chatDraft);

  const hostQ = useGetHostQuery(hostSlug);
  const propQ = useGetProposalsQuery({ hostSlug, week, dur: durationMins });
  const chat = useChatStream();

  return (
    <Phone>
      <MobileBar trailing={<Button size="sm" variant="ghost">✕</Button>} />
      <div
        style={{
          padding: "16px 16px 8px",
          display: "flex",
          flexDirection: "column",
          gap: 4,
        }}
      >
        <Eyebrow>Booking with</Eyebrow>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: "var(--color-ink)",
              color: "var(--color-card)",
              display: "grid",
              placeItems: "center",
              fontFamily: "var(--font-display)",
              fontSize: 15,
            }}
          >
            {hostQ.data?.initial ?? "S"}
          </div>
          <div>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 20,
                letterSpacing: "-0.5px",
              }}
            >
              {hostQ.data?.name ?? "…"}
            </div>
            <div
              style={{
                fontSize: 11,
                color: "var(--color-ink-3)",
                fontFamily: "var(--font-mono)",
              }}
            >
              {durationMins} min · Zoom
            </div>
          </div>
          <div style={{ marginLeft: "auto" }}>
            <Duration value={`${durationMins}m`} />
          </div>
        </div>
      </div>

      <div style={{ padding: "8px 14px 10px" }}>
        <div
          style={{
            background: "var(--color-card)",
            border: "1px solid var(--color-line)",
            borderRadius: 8,
            boxShadow: "var(--shadow-card)",
            overflow: "hidden",
          }}
        >
          <div style={{ padding: "12px 14px 10px" }}>
            <Eyebrow>Conversation</Eyebrow>
            <div
              style={{
                fontSize: 13,
                letterSpacing: "-0.1px",
                marginTop: 6,
                lineHeight: 1.4,
              }}
            >
              {propQ.isLoading
                ? "Loading proposals…"
                : `${propQ.data?.length ?? 0} openings this week.`}
            </div>
          </div>
          <div
            style={{
              height: 1,
              background: "rgba(23,23,26,0.08)",
              margin: "0 14px",
            }}
          />
          <div style={{ padding: "10px 14px 12px" }}>
            <ChatInput
              value={chatDraft}
              onChange={(v) => dispatch(setChatDraft(v))}
              onSubmit={() => chat.send(chatDraft)}
              disabled={chat.status === "streaming" || chat.status === "disabled"}
              placeholder='"sat morning?"'
              hint={
                chat.status === "disabled"
                  ? "Set SIMPLECAL_ANTHROPIC_API_KEY"
                  : undefined
              }
            />
          </div>
        </div>
      </div>

      <div
        style={{
          padding: "0 14px 10px",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
        }}
      >
        <Calendar
          width={348}
          height={260}
          days={DAYS}
          hours={HOURS}
          slots={propQ.data ?? []}
          dim={propQ.isFetching}
          todayIdx={4}
          onSlotClick={(slot) => dispatch(selectSlot(slot))}
        />
      </div>

      <BottomNav active="Book" />
    </Phone>
  );
}
