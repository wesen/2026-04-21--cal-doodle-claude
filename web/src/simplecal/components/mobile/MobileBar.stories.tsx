import type { Meta, StoryObj } from "@storybook/react";
import { MobileBar } from "./MobileBar";
import { Button } from "../Button";

const meta: Meta<typeof MobileBar> = {
  title: "Simplecal/Mobile/MobileBar",
  component: MobileBar,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof MobileBar>;

export const Wordmark: Story = { args: {} };
export const Title: Story = { args: { title: "This week" } };
export const WithLeading: Story = {
  args: { title: "Chat", leading: <Button size="sm" variant="ghost">←</Button> },
};
export const FullBar: Story = {
  args: {
    title: "Chat",
    leading: <Button size="sm" variant="ghost">←</Button>,
    trailing: <Button size="sm">📅 Grid</Button>,
  },
};
