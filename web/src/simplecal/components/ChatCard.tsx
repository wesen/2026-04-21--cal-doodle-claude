import React from "react";
import { PARTS } from "../parts";
import { Eyebrow } from "./Eyebrow";

interface ChatCardProps {
  host?: React.ReactNode;
  messages?: React.ReactNode;
  input?: React.ReactNode;
  footer?: React.ReactNode;
  width?: number | string;
  style?: React.CSSProperties;
}

export function ChatCard({ host, messages, input, footer, width, style }: ChatCardProps) {
  return (
    <div data-part={PARTS.chatCard} style={{ width, ...style }}>
      {host && <div data-part={PARTS.chatCardHost}>{host}</div>}
      {host && messages && <div data-part={PARTS.chatCardDivider} />}
      {messages && (
        <div data-part={PARTS.chatCardBody}>
          <Eyebrow>Conversation</Eyebrow>
          <div style={{ flex: 1, overflow: "hidden" }}>{messages}</div>
          {input}
          {footer && <Eyebrow tone="ink-4" data-part={PARTS.chatCardFooter}>{footer}</Eyebrow>}
        </div>
      )}
    </div>
  );
}
