import React from "react";
import { PARTS } from "../../parts";
import { Eyebrow } from "../Eyebrow";
import { Button } from "../Button";
import { setWeek, useAppDispatch, useAppSelector } from "../../store";
import { currentIsoWeek } from "../../store/bookingSlice";

interface WeekHeadProps {
  month?: string;
  range?: string;
  right?: React.ReactNode;
}

function parseIsoWeek(week: string): { year: number; weekNum: number } | null {
  const m = /^(\d{4})-W(\d{2})$/.exec(week);
  if (!m) return null;
  return { year: parseInt(m[1], 10), weekNum: parseInt(m[2], 10) };
}

function isoWeekShift(week: string, delta: number): string {
  const p = parseIsoWeek(week);
  if (!p) return week;
  let { year, weekNum } = p;
  weekNum += delta;
  while (weekNum < 1) {
    year -= 1;
    weekNum += 52;
  }
  while (weekNum > 52) {
    year += 1;
    weekNum -= 52;
  }
  return `${year}-W${String(weekNum).padStart(2, "0")}`;
}

function isoWeekMondayUtc(week: string): Date | null {
  const p = parseIsoWeek(week);
  if (!p) return null;
  const jan4 = new Date(Date.UTC(p.year, 0, 4));
  const dow = jan4.getUTCDay() || 7;
  const monday1 = new Date(jan4);
  monday1.setUTCDate(jan4.getUTCDate() - (dow - 1));
  const target = new Date(monday1);
  target.setUTCDate(monday1.getUTCDate() + (p.weekNum - 1) * 7);
  return target;
}

function formatRange(week: string): { month: string; range: string } | null {
  const monday = isoWeekMondayUtc(week);
  if (!monday) return null;
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);
  const month = monday.toLocaleDateString(undefined, { month: "long", timeZone: "UTC" });
  const range =
    monday.getUTCMonth() === sunday.getUTCMonth()
      ? `${monday.getUTCDate()}–${sunday.getUTCDate()}`
      : `${monday.toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" })} – ${sunday.toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" })}`;
  return { month, range };
}

export function WeekHead({ month: monthProp, range: rangeProp, right }: WeekHeadProps) {
  const dispatch = useAppDispatch();
  const week = useAppSelector((s) => s.booking.week);
  const formatted = formatRange(week);
  const month = monthProp ?? formatted?.month ?? "—";
  const range = rangeProp ?? formatted?.range ?? week;

  return (
    <div data-part={PARTS.weekHead}>
      <div>
        <Eyebrow>Week of · {week}</Eyebrow>
        <h1>
          {month} <span>{range}</span>
        </h1>
      </div>
      <div data-part={PARTS.weekHeadRight}>
        {right ?? (
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => dispatch(setWeek(isoWeekShift(week, -1)))}
            >
              ←
            </Button>
            <Button
              size="sm"
              onClick={() => dispatch(setWeek(currentIsoWeek()))}
            >
              Today
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => dispatch(setWeek(isoWeekShift(week, 1)))}
            >
              →
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
