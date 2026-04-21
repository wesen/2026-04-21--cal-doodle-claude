import type { Meta, StoryObj } from "@storybook/react";
import { Host } from "./Host";

const meta: Meta<typeof Host> = {
  title: "Simplecal/Primitives/Host",
  component: Host,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof Host>;

export const Default: Story = {
  args: { blurb: "Tell me when works in plain english, or pick a slot on the right." },
  render: (args) => (
    <div style={{ width: 320 }}>
      <Host {...args} />
    </div>
  ),
};
export const NoBlurb: Story = {
  render: () => (
    <div style={{ width: 320 }}>
      <Host />
    </div>
  ),
};
export const CustomName: Story = {
  render: () => (
    <div style={{ width: 320 }}>
      <Host name="Anya Volkov" initial="A" duration="45m" blurb="Longer sessions, deeper dives." />
    </div>
  ),
};
export const Fifteen: Story = {
  render: () => (
    <div style={{ width: 320 }}>
      <Host duration="15m" blurb="Quick chat — 15 min is plenty." />
    </div>
  ),
};
