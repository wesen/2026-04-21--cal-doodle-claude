export type Tone = "coral" | "slate" | "moss" | "ochre";

export interface ProposalSlot {
  day: number;       // 0 Mon – 6 Sun
  hour: number;      // float, hours since first visible row
  mins: number;      // duration in minutes
  label: string;
  label2?: string;
  tone?: Tone | null;
  selected?: boolean;
  ghost?: boolean;
  dashed?: boolean;
  startUtc?: string; // RFC3339 — present on live proposals from /api/availability
  endUtc?: string;
}

export interface CalendarDay {
  name: string;
  date: number;
}

export interface ChatMessage {
  from: "user" | "bot";
  time: string;
  body: React.ReactNode;
  last?: boolean;
}

export interface ChatTurn {
  role: "user" | "assistant";
  text: string;
  time: string;
  streaming?: boolean;
}

export interface ParseWindow {
  days: number[];
  startMin: number;
  endMin: number;
}

export interface ParsedAvailability {
  windows: ParseWindow[];
  durationMins?: number;
  tone?: Tone;
  note?: string;
}
