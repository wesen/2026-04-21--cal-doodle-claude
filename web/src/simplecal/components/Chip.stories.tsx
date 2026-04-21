import type { Meta, StoryObj } from "@storybook/react";
import { Chip } from "./Chip";

const meta: Meta<typeof Chip> = {
  title: "Simplecal/Primitives/Chip",
  component: Chip,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof Chip>;

export const Default: Story = { args: { children: "evenings" } };
export const Coral: Story = { args: { children: "user voice", tone: "coral" } };
export const Slate: Story = { args: { children: "no mornings before 10", tone: "slate" } };
export const Moss: Story = { args: { children: "15m buffer between meetings", tone: "moss" } };
export const Ochre: Story = { args: { children: "away Apr 28–May 2", tone: "ochre" } };
export const Dismissible: Story = {
  args: { children: "no back-to-back calls on tuesdays", tone: "slate", dismissible: true },
};
export const SmallDensity: Story = {
  args: { children: "mornings next week", density: "sm" },
};

export const SuggestionRow: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", maxWidth: 420 }}>
      {["evenings", "weekends", "mornings next week", "tomorrow afternoon", "this friday", "next tuesday"].map((s) => (
        <Chip key={s}>{s}</Chip>
      ))}
    </div>
  ),
};

export const RulesStack: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", maxWidth: 420 }}>
      <Chip tone="slate" dismissible>no meetings before 10am</Chip>
      <Chip tone="slate" dismissible>fridays focus after 1pm</Chip>
      <Chip tone="moss" dismissible>15m buffer between meetings</Chip>
      <Chip tone="moss" dismissible>weekends off unless urgent</Chip>
      <Chip tone="ochre" dismissible>away Apr 28–May 2</Chip>
    </div>
  ),
};
