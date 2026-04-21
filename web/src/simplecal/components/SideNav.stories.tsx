import type { Meta, StoryObj } from "@storybook/react";
import { SideNav } from "./SideNav";

const meta: Meta<typeof SideNav> = {
  title: "Simplecal/Primitives/SideNav",
  component: SideNav,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof SideNav>;

export const Dashboard: Story = { args: { active: "Dashboard" } };
export const EventTypes: Story = { args: { active: "Event types" } };
export const Availability: Story = { args: { active: "Availability" } };
export const Integrations: Story = { args: { active: "Integrations" } };
export const Settings: Story = { args: { active: "Settings" } };
export const AltWorkspace: Story = { args: { workspace: "Anya Volkov", active: "Availability" } };
export const CustomItems: Story = {
  args: {
    active: "Team",
    items: ["Dashboard", "Team", "Bookings", "Reports", "Settings"],
  },
};
