import type { Meta, StoryObj } from "@storybook/react";
import { Summary } from "./Summary";
import { Token } from "./Token";

const meta: Meta<typeof Summary> = {
  title: "Simplecal/Primitives/Summary",
  component: Summary,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof Summary>;

export const Ink: Story = {
  args: { lead: "Nothing booked yet — pick or describe", trail: "9 openings this week" },
};
export const Coral: Story = {
  args: {
    dot: "coral",
    lead: <span>4 proposals · <Token tone="coral" plain>tap to select</Token></span>,
    trail: "Picks: Fri 5 · Fri 6 · Sat 11 · Sat 3",
  },
};
export const Slate: Story = {
  args: { dot: "slate", lead: "Parsing your request…", trail: "Matching against open times" },
};
export const Moss: Story = {
  args: {
    dot: "moss",
    lead: <span>1 held · <Token tone="moss" plain>Fri 5:00 PM</Token></span>,
    trail: "Other proposals dimmed — click to switch",
  },
};
export const Ochre: Story = {
  args: {
    dot: "ochre",
    lead: "No openings this week",
    trail: "Nearest availability: Thu Apr 30",
  },
};
