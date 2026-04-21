import type { Meta, StoryObj } from "@storybook/react";
import { PulseDots } from "./PulseDots";
import { Eyebrow } from "./Eyebrow";

const meta: Meta<typeof PulseDots> = {
  title: "Simplecal/Primitives/PulseDots",
  component: PulseDots,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof PulseDots>;

export const Default: Story = {};

export const WithLabel: Story = {
  render: () => (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <PulseDots />
      <Eyebrow>Scanning calendar</Eyebrow>
    </div>
  ),
};
