import React from "react";
import { PARTS } from "../parts";
import { TopRail } from "./TopRail";
import { Eyebrow } from "./Eyebrow";
import { Mark } from "./Mark";

interface PageProps {
  rail?: React.ReactNode | null;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

const defaultTrailing = (
  <>
    <Eyebrow>Pacific · PDT</Eyebrow>
    <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--color-ink-3)" }}>
      cal.me/shawn
    </div>
  </>
);

export function Page({ rail, children, style }: PageProps) {
  return (
    <div data-part={PARTS.page} style={style}>
      {rail === null ? null : rail ?? <TopRail trailing={defaultTrailing} />}
      {children}
    </div>
  );
}

interface BookingBodyProps {
  chat: React.ReactNode;
  right: React.ReactNode;
}

export function BookingBody({ chat, right }: BookingBodyProps) {
  return (
    <div data-part={PARTS.booking}>
      {chat}
      <div data-part={PARTS.bookingRight}>{right}</div>
    </div>
  );
}

export function Stage({ children }: { children: React.ReactNode }) {
  return <div data-part={PARTS.stage}>{children}</div>;
}

export { Mark };
