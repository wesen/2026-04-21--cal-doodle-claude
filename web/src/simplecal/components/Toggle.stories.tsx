import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Toggle } from "./Toggle";

const meta: Meta<typeof Toggle> = {
  title: "Simplecal/Primitives/Toggle",
  component: Toggle,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof Toggle>;

export const Off: Story = { args: { on: false } };
export const On: Story = { args: { on: true } };

export const Interactive: Story = {
  render: () => {
    const [on, setOn] = useState(false);
    return <Toggle on={on} onClick={() => setOn((v) => !v)} />;
  },
};

export const Row: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, width: 280 }}>
      {[true, true, false, true, false].map((v, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 0",
            borderBottom: "1px solid var(--color-line-2)",
          }}
        >
          <div style={{ flex: 1, fontSize: 13 }}>Option {i + 1}</div>
          <Toggle on={v} />
        </div>
      ))}
    </div>
  ),
};
