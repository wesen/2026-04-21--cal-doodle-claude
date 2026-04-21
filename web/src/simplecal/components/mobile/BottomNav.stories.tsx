import type { Meta, StoryObj } from "@storybook/react";
import { BottomNav } from "./BottomNav";

const meta: Meta<typeof BottomNav> = {
  title: "Simplecal/Mobile/BottomNav",
  component: BottomNav,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof BottomNav>;

export const Book: Story = { args: { active: "Book" } };
export const Chat: Story = { args: { active: "Chat" } };
export const Meetings: Story = { args: { active: "Meetings" } };
export const Me: Story = { args: { active: "Me" } };
