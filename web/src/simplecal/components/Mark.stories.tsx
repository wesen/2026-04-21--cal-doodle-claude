import type { Meta, StoryObj } from "@storybook/react";
import { Mark } from "./Mark";

const meta: Meta<typeof Mark> = {
  title: "Simplecal/Primitives/Mark",
  component: Mark,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof Mark>;

export const Default: Story = {};
export const Small: Story = { args: { size: 14 } };
export const Medium: Story = { args: { size: 20 } };
export const Large: Story = { args: { size: 32 } };
export const Display: Story = { args: { size: 48 } };

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {[12, 14, 18, 22, 28, 36, 48].map((s) => (
        <Mark key={s} size={s} />
      ))}
    </div>
  ),
};
