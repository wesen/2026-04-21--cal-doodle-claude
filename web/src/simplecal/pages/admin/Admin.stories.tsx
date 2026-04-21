import type { Meta, StoryObj } from "@storybook/react";
import {
  DashboardPage,
  EventTypesPage,
  AvailabilityPage,
  IntegrationsPage,
  SettingsPage,
} from "./index";

const meta: Meta = {
  title: "Simplecal/Screens/Admin",
  parameters: { layout: "fullscreen" },
};
export default meta;

type Story = StoryObj;

export const Dashboard: Story = { render: () => <DashboardPage /> };
export const EventTypes: Story = { render: () => <EventTypesPage /> };
export const Availability: Story = { render: () => <AvailabilityPage /> };
export const Integrations: Story = { render: () => <IntegrationsPage /> };
export const Settings: Story = { render: () => <SettingsPage /> };
