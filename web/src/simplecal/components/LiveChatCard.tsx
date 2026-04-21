import type { ReactNode } from "react";
import { ChatCard } from "./ChatCard";
import { ChatInput } from "./ChatInput";
import { Host } from "./Host";
import { Message } from "./Message";
import { Eyebrow } from "./Eyebrow";
import { Token } from "./Token";
import { useAppDispatch, useAppSelector } from "../store";
import { setChatDraft } from "../store/bookingSlice";
import { useChatStream } from "../store/useChatStream";
import { useGetHostQuery } from "../store/api";

interface LiveChatCardProps {
  blurbFallback?: ReactNode;
  emptyHint?: ReactNode;
  placeholder?: string;
  footer?: ReactNode;
  action?: string;
  hint?: string;
  durationLabel?: string;
  onParsedChange?: () => void;
}

export function LiveChatCard({
  blurbFallback = "Tell me when works in plain english.",
  emptyHint = "Ask anything — 'fridays after 5', 'mornings next week'.",
  placeholder = '"fri after 5 + sat morning"',
  footer = "⏎ send · ⌘⏎ send",
  action = "Send",
  hint,
  durationLabel,
}: LiveChatCardProps) {
  const dispatch = useAppDispatch();
  const hostSlug = useAppSelector((s) => s.booking.hostSlug);
  const draft = useAppSelector((s) => s.booking.chatDraft);
  const messages = useAppSelector((s) => s.booking.chatMessages);
  const parsed = useAppSelector((s) => s.booking.chatParsed);
  const durationMins = useAppSelector((s) => s.booking.durationMins);

  const hostQ = useGetHostQuery(hostSlug);
  const chat = useChatStream();

  const disabled = chat.status === "streaming" || chat.status === "disabled";
  const disabledHint =
    chat.status === "disabled"
      ? "Set SIMPLECAL_ANTHROPIC_API_KEY to enable chat"
      : hint;

  return (
    <ChatCard
      host={
        <Host
          name={hostQ.data?.name}
          initial={hostQ.data?.initial}
          duration={durationLabel ?? `${durationMins}m`}
          blurb={hostQ.data?.blurb ?? blurbFallback}
        />
      }
      messages={
        <>
          {messages.length === 0 && (
            <Message from="bot" time="now" last>
              {emptyHint}
            </Message>
          )}
          {messages.map((m, i) => (
            <Message
              key={i}
              from={m.role === "user" ? "user" : "bot"}
              time={m.time}
              last={i === messages.length - 1}
            >
              {m.text || (m.streaming ? <em style={{ color: "var(--color-ink-3)" }}>…</em> : null)}
            </Message>
          ))}
          {parsed && parsed.windows.length > 0 && (
            <div style={{ marginTop: 10 }}>
              <Eyebrow tone={parsed.tone ?? "slate"}>
                {parsed.windows.length} window{parsed.windows.length === 1 ? "" : "s"}
                {parsed.durationMins ? ` · ${parsed.durationMins}m` : ""} recorded
              </Eyebrow>
              {parsed.note && (
                <div style={{ marginTop: 6, fontSize: 12, color: "var(--color-ink-3)" }}>
                  {parsed.note}
                </div>
              )}
            </div>
          )}
          {chat.status === "disabled" && (
            <div style={{ marginTop: 10 }}>
              <Eyebrow tone="ochre">
                chat unavailable · <Token tone="ochre" plain>set SIMPLECAL_ANTHROPIC_API_KEY</Token>
              </Eyebrow>
            </div>
          )}
          {chat.status === "error" && chat.error && (
            <div style={{ marginTop: 10 }}>
              <Eyebrow tone="ochre">error · {chat.error}</Eyebrow>
            </div>
          )}
        </>
      }
      input={
        <ChatInput
          value={draft}
          onChange={(v) => dispatch(setChatDraft(v))}
          onSubmit={() => chat.send(draft)}
          disabled={disabled}
          placeholder={placeholder}
          action={action}
          hint={disabledHint}
        />
      }
      footer={footer}
    />
  );
}
