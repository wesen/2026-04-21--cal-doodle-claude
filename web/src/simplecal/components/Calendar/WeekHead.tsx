import React from "react";
import { PARTS } from "../../parts";
import { Eyebrow } from "../Eyebrow";
import { Button } from "../Button";

interface WeekHeadProps {
  month?: string;
  range?: string;
  right?: React.ReactNode;
}

export function WeekHead({ month = "April", range = "20–26", right }: WeekHeadProps) {
  return (
    <div data-part={PARTS.weekHead}>
      <div>
        <Eyebrow>Week of</Eyebrow>
        <h1>
          {month} <span>{range}</span>
        </h1>
      </div>
      <div data-part={PARTS.weekHeadRight}>
        {right ?? (
          <>
            <Button variant="ghost" size="sm">
              ←
            </Button>
            <Button size="sm">Today</Button>
            <Button variant="ghost" size="sm">
              →
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
