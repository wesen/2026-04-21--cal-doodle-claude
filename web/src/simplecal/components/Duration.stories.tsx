import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Duration } from "./Duration";

const meta: Meta<typeof Duration> = {
  title: "Simplecal/Primitives/Duration",
  component: Duration,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof Duration>;

export const Default: Story = { args: { value: "30m" } };
export const Fifteen: Story = { args: { value: "15m" } };
export const FortyFive: Story = { args: { value: "45m" } };

export const CustomOptions: Story = {
  args: { value: "20m", options: ["20m", "30m", "60m", "90m"] },
};

export const Interactive: Story = {
  render: () => {
    const [v, setV] = useState("30m");
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-start" }}>
        <Duration value={v} onChange={setV} />
        <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-ink-3)" }}>
          selected → {v}
        </div>
      </div>
    );
  },
};
