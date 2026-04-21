import React from "react";
import { PARTS } from "../parts";
import { Mark } from "./Mark";
import { Eyebrow } from "./Eyebrow";

interface TopRailProps {
  section?: string;
  trailing?: React.ReactNode;
}

export function TopRail({ section = "Booking", trailing }: TopRailProps) {
  return (
    <div data-part={PARTS.topRail}>
      <Mark />
      <Eyebrow tone="ink-4">— {section}</Eyebrow>
      <div data-part={PARTS.topRailTrailing}>{trailing}</div>
    </div>
  );
}
