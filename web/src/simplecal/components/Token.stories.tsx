import type { Meta, StoryObj } from "@storybook/react";
import { Token } from "./Token";

const meta: Meta<typeof Token> = {
  title: "Simplecal/Primitives/Token",
  component: Token,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof Token>;

export const Coral: Story = { args: { children: "user voice", tone: "coral" } };
export const Slate: Story = { args: { children: "Fri ≥ 17:00", tone: "slate" } };
export const Moss: Story = { args: { children: "5:00 – 5:30 PM", tone: "moss" } };
export const Ochre: Story = { args: { children: "Locked 10:00", tone: "ochre" } };
export const Plain: Story = {
  args: { children: "tap to select", tone: "coral", plain: true },
};

export const InProse: Story = {
  render: () => (
    <p style={{ maxWidth: 520, fontSize: 14, lineHeight: 1.6 }}>
      Reading as <Token tone="slate">Fri ≥ 17:00</Token> and{" "}
      <Token tone="slate">Sat &lt; 18:00</Token>. Found <b>4 openings</b> — you said{" "}
      <Token tone="coral">fridays after 5</Token> and{" "}
      <Token tone="coral">saturdays before dinner</Token>, and we held{" "}
      <Token tone="moss">Fri 5:00–5:30 PM</Token> for you.
    </p>
  ),
};

export const AllTonesGrid: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 14 }}>
      <div>
        <Token tone="coral">coral</Token> — user voice
      </div>
      <div>
        <Token tone="slate">slate</Token> — parsed tokens
      </div>
      <div>
        <Token tone="moss">moss</Token> — confirmed/positive
      </div>
      <div>
        <Token tone="ochre">ochre</Token> — warning/hold
      </div>
    </div>
  ),
};
