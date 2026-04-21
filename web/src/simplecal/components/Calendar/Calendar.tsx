import React from "react";
import { PARTS } from "../../parts";
import type { CalendarDay, ProposalSlot } from "../../types";

export interface CalendarProps {
  width: number;
  height: number;
  days?: CalendarDay[];
  hours?: string[];
  slots?: ProposalSlot[];
  todayIdx?: number | null;
  dim?: boolean;
  onSlotClick?: (slot: ProposalSlot, index: number) => void;
}

const DEFAULT_DAYS: CalendarDay[] = [
  { name: "Mon", date: 20 },
  { name: "Tue", date: 21 },
  { name: "Wed", date: 22 },
  { name: "Thu", date: 23 },
  { name: "Fri", date: 24 },
  { name: "Sat", date: 25 },
  { name: "Sun", date: 26 },
];
const DEFAULT_HOURS = ["9 AM", "10", "11", "12 PM", "1", "2", "3", "4", "5", "6"];
const GUTTER = 56;
const HEADER = 52;

export function Calendar({
  width,
  height,
  days = DEFAULT_DAYS,
  hours = DEFAULT_HOURS,
  slots = [],
  todayIdx = 4,
  dim = false,
  onSlotClick,
}: CalendarProps) {
  const colW = (width - GUTTER) / days.length;
  const rowH = (height - HEADER) / hours.length;

  return (
    <div
      data-part={PARTS.calendar}
      {...(dim ? { "data-dim": "true" } : {})}
      style={{ width, height }}
    >
      <div
        data-part={PARTS.calHeader}
        style={{
          height: HEADER,
          gridTemplateColumns: `${GUTTER}px repeat(${days.length}, 1fr)`,
        }}
      >
        <div />
        {days.map((d, i) => (
          <div key={i} data-part={PARTS.calDayHead}>
            <div data-part={PARTS.calDayDate} {...(i === todayIdx ? { "data-today": "true" } : {})}>
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 10,
                  letterSpacing: 1.5,
                  textTransform: "uppercase",
                  color: "var(--color-ink-3)",
                  display: "block",
                  lineHeight: 1,
                  marginBottom: 2,
                }}
              >
                {d.name}
              </span>
              {d.date}
              {i === todayIdx && <i />}
            </div>
          </div>
        ))}
      </div>

      <div data-part={PARTS.calBody} style={{ height: height - HEADER }}>
        <div data-part={PARTS.calGutter} style={{ width: GUTTER }}>
          {hours.map((h, i) => (
            <div key={i} style={{ height: rowH }}>
              {h}
            </div>
          ))}
        </div>

        {hours.map((_, i) => (
          <div
            key={`r${i}`}
            data-part={PARTS.calHourRow}
            {...(i % 2 === 0 ? { "data-major": "true" } : {})}
            style={{ left: GUTTER, right: 0, top: i * rowH }}
          />
        ))}

        {Array.from({ length: days.length - 1 }).map((_, i) => (
          <div
            key={`d${i}`}
            data-part={PARTS.calHourRow}
            data-major="true"
            style={{
              left: GUTTER + (i + 1) * colW,
              top: 0,
              bottom: 0,
              height: "auto",
              width: 1,
            }}
          />
        ))}

        {todayIdx != null && (
          <div
            data-part={PARTS.calTodayRule}
            style={{ left: GUTTER + todayIdx * colW }}
          />
        )}

        {slots.map((s, idx) => {
          const left = GUTTER + s.day * colW + 8;
          const top = s.hour * rowH + 3;
          const w = colW - 16;
          const h = (s.mins / 60) * rowH - 6;

          const dataAttrs: Record<string, string> = {};
          if (s.selected) dataAttrs["data-selected"] = "true";
          if (s.ghost) dataAttrs["data-ghost"] = "true";
          if (s.dashed) dataAttrs["data-dashed"] = "true";
          if (s.tone && !s.selected && !s.ghost) dataAttrs["data-tone"] = s.tone;

          const label2 = s.label2 ?? (s.selected ? "selected" : "30m");
          const showLabel2 = s.label2 !== "";

          const isClickable = !!onSlotClick && !s.ghost && !s.dashed;
          return (
            <div
              key={idx}
              data-part={PARTS.calSlot}
              {...dataAttrs}
              onClick={isClickable ? () => onSlotClick!(s, idx) : undefined}
              role={isClickable ? "button" : undefined}
              tabIndex={isClickable ? 0 : undefined}
              style={{ left, top, width: w, height: h, cursor: isClickable ? "pointer" : undefined }}
            >
              <span data-part={PARTS.calSlotLabel}>{s.label}</span>
              {showLabel2 && <span data-part={PARTS.calSlotLabel2}>{label2}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
