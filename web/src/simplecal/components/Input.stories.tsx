import type { Meta, StoryObj } from "@storybook/react";
import { Input } from "./Input";

const meta: Meta<typeof Input> = {
  title: "Simplecal/Primitives/Input",
  component: Input,
  parameters: { layout: "padded" },
  decorators: [(S) => <div style={{ width: 360 }}><S /></div>],
};
export default meta;
type Story = StoryObj<typeof Input>;

export const Placeholder: Story = {
  args: { placeholder: '"fri after 5 + sat morning"', caret: true },
};
export const Filled: Story = {
  args: { value: "no calls the week of jun 2", action: "Send" },
};
export const WithCaret: Story = {
  args: { placeholder: '"sat morning?"', caret: true },
};
export const NoAction: Story = {
  args: { placeholder: "Type a message…", action: null },
};
export const Small: Story = {
  args: { placeholder: "small input", size: "sm", caret: true },
};
export const CustomAction: Story = {
  args: { placeholder: "Describe a rule", caret: true, action: "Add rule" },
};

export const Stack: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, width: 360 }}>
      <Input placeholder='"sat morning"' caret />
      <Input value="no calls tuesdays" caret />
      <Input placeholder="send…" action={null} />
      <Input placeholder="inline" size="sm" action="Send" />
    </div>
  ),
};
