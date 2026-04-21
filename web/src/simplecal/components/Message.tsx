import React from "react";
import { PARTS } from "../parts";
import { Eyebrow } from "./Eyebrow";

interface MessageProps {
  from?: "bot" | "user";
  time?: string;
  last?: boolean;
  children: React.ReactNode;
}

export function Message({ from = "bot", time = "now", last, children }: MessageProps) {
  const isUser = from === "user";
  return (
    <div data-part={PARTS.message} {...(last ? { "data-last": "true" } : {})}>
      <div data-part={PARTS.messageHead}>
        <Eyebrow tone={isUser ? "coral" : "ink-2"}>{isUser ? "You" : "Assistant"}</Eyebrow>
        <Eyebrow tone="ink-4">{time}</Eyebrow>
      </div>
      <div data-part={PARTS.messageBody}>{children}</div>
    </div>
  );
}
