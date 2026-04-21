import type { Meta, StoryObj } from "@storybook/react";
import { Calendar } from "./Calendar";
import type { ProposalSlot, CalendarDay } from "../../types";
import { DEFAULT_PROPOSALS } from "../../data/fixtures";

const meta: Meta<typeof Calendar> = {
  title: "Simplecal/Composites/Calendar",
  component: Calendar,
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof Calendar>;

export const Empty: Story = { args: { width: 880, height: 560 } };

export const Dim: Story = { args: { width: 880, height: 560, dim: true } };

export const WithProposals: Story = {
  args: { width: 880, height: 560, slots: DEFAULT_PROPOSALS },
};

export const Selected: Story = {
  args: {
    width: 880,
    height: 560,
    slots: DEFAULT_PROPOSALS.map((s, i) =>
      i === 0
        ? { ...s, selected: true, label2: "selected" }
        : { ...s, ghost: true, tone: null },
    ),
  },
};

export const Conflict: Story = {
  args: {
    width: 880,
    height: 560,
    slots: [
      ...DEFAULT_PROPOSALS,
      { day: 4, hour: 8, mins: 60, label: "Your cal", tone: "ochre", dashed: true, label2: "busy" },
    ],
  },
};

export const Refining: Story = {
  args: {
    width: 880,
    height: 560,
    slots: [
      { day: 4, hour: 8, mins: 60, label: "5:00 PM", ghost: true, dashed: true, label2: "dropped" },
      { day: 4, hour: 9.1, mins: 50, label: "6:00 PM", ghost: true, dashed: true, label2: "dropped" },
      { day: 5, hour: 0, mins: 60, label: "9:00 AM", tone: "coral" },
      { day: 5, hour: 1, mins: 60, label: "10:00 AM", tone: "coral" },
      { day: 5, hour: 2, mins: 60, label: "11:00 AM", tone: "coral" },
    ] satisfies ProposalSlot[],
  },
};

export const MobileCompact: Story = {
  args: {
    width: 348,
    height: 260,
    days: [
      { name: "M", date: 20 },
      { name: "T", date: 21 },
      { name: "W", date: 22 },
      { name: "T", date: 23 },
      { name: "F", date: 24 },
      { name: "S", date: 25 },
      { name: "S", date: 26 },
    ] satisfies CalendarDay[],
    hours: ["9A", "11", "1P", "3", "5"],
    slots: [
      { day: 4, hour: 3.2, mins: 50, label: "5 PM", tone: "coral" },
      { day: 5, hour: 1.1, mins: 50, label: "11 AM", tone: "coral" },
    ],
    todayIdx: 4,
  },
};

export const AllTones: Story = {
  args: {
    width: 880,
    height: 560,
    slots: [
      { day: 0, hour: 2, mins: 60, label: "Coral", tone: "coral" },
      { day: 1, hour: 2, mins: 60, label: "Slate", tone: "slate" },
      { day: 2, hour: 2, mins: 60, label: "Moss", tone: "moss" },
      { day: 3, hour: 2, mins: 60, label: "Ochre", tone: "ochre" },
      { day: 4, hour: 2, mins: 60, label: "Selected", selected: true, label2: "selected" },
      { day: 5, hour: 2, mins: 60, label: "Ghost", ghost: true, label2: "dropped", dashed: true },
    ],
  },
};
