import type { ProposalSlot } from "../types";

export const DEFAULT_PROPOSALS: ProposalSlot[] = [
  { day: 4, hour: 8, mins: 60, label: "5:00 PM", tone: "coral" },
  { day: 4, hour: 9.1, mins: 50, label: "6:00 PM", tone: "coral" },
  { day: 5, hour: 2, mins: 60, label: "11:00 AM", tone: "coral" },
  { day: 5, hour: 6, mins: 60, label: "3:00 PM", tone: "coral" },
];

export const HOST_FIXTURE = {
  name: "Shawn Chen",
  initial: "S",
  slug: "cal.me/shawn",
  timezone: "Pacific · PDT",
};
