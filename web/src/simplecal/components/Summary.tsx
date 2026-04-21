import React from "react";
import { PARTS } from "../parts";
import type { Tone } from "../types";

interface SummaryProps {
  dot?: Tone | "ink";
  lead: React.ReactNode;
  trail?: React.ReactNode;
}

export function Summary({ dot = "ink", lead, trail }: SummaryProps) {
  return (
    <div data-part={PARTS.summary}>
      <div data-part={PARTS.summaryLead}>
        <span
          data-part={PARTS.summaryDot}
          {...(dot !== "ink" ? { "data-tone": dot } : {})}
        />
        {lead}
      </div>
      {trail && <div data-part={PARTS.summaryTrail}>{trail}</div>}
    </div>
  );
}
