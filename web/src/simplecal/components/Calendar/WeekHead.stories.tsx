import type { Meta, StoryObj } from "@storybook/react";
import { WeekHead } from "./WeekHead";
import { Button } from "../Button";
import { Eyebrow } from "../Eyebrow";
import { Toggle } from "../Toggle";

const meta: Meta<typeof WeekHead> = {
  title: "Simplecal/Primitives/WeekHead",
  component: WeekHead,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof WeekHead>;

export const Default: Story = {};
export const MaySecond: Story = { args: { month: "May", range: "4–10" } };
export const WithOverlay: Story = {
  args: {
    right: (
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Toggle on />
          <Eyebrow>Overlay my cal</Eyebrow>
        </div>
        <Button size="sm" variant="ghost">←</Button>
        <Button size="sm" variant="ghost">→</Button>
      </div>
    ),
  },
};
