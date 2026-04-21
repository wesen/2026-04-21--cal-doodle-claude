import type { Meta, StoryObj } from "@storybook/react";
import { Eyebrow } from "./Eyebrow";

const meta: Meta<typeof Eyebrow> = {
  title: "Simplecal/Primitives/Eyebrow",
  component: Eyebrow,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof Eyebrow>;

export const Default: Story = { args: { children: "Conversation" } };
export const Coral: Story = { args: { children: "You", tone: "coral" } };
export const Slate: Story = { args: { children: "Assistant", tone: "slate" } };
export const Moss: Story = { args: { children: "Confirmed", tone: "moss" } };
export const Ochre: Story = { args: { children: "Hold · 09:42", tone: "ochre" } };
export const Ink2: Story = { args: { children: "Assistant", tone: "ink-2" } };
export const Ink4Muted: Story = { args: { children: "Pacific · PDT", tone: "ink-4" } };

export const AllTones: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <Eyebrow>default</Eyebrow>
      <Eyebrow tone="coral">coral</Eyebrow>
      <Eyebrow tone="slate">slate</Eyebrow>
      <Eyebrow tone="moss">moss</Eyebrow>
      <Eyebrow tone="ochre">ochre</Eyebrow>
      <Eyebrow tone="ink-2">ink-2</Eyebrow>
      <Eyebrow tone="ink-4">ink-4</Eyebrow>
    </div>
  ),
};

export const LongText: Story = {
  args: { children: "This eyebrow has a very long label that should still read as a mono eyebrow" },
};
