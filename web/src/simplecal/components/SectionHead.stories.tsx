import type { Meta, StoryObj } from "@storybook/react";
import { SectionHead } from "./SectionHead";
import { Button } from "./Button";

const meta: Meta<typeof SectionHead> = {
  title: "Simplecal/Primitives/SectionHead",
  component: SectionHead,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof SectionHead>;

export const Default: Story = { args: { title: "This week" } };
export const WithEyebrow: Story = {
  args: { title: "This week", eyebrow: "Overview" },
};
export const WithRight: Story = {
  args: {
    title: "Event types",
    eyebrow: "What can people book?",
    right: <Button variant="primary">+ New type</Button>,
  },
};

export const Stack: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 40, width: 520 }}>
      <SectionHead eyebrow="Overview" title="This week" right={<Button variant="primary">Share link →</Button>} />
      <SectionHead eyebrow="Weekly hours" title="Default schedule" />
      <SectionHead eyebrow="AI rules" title="Teach me, in plain english" />
      <SectionHead eyebrow="Account" title="Settings" />
    </div>
  ),
};
