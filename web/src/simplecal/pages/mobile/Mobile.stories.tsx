import type { Meta, StoryObj } from "@storybook/react";
import {
  MobileBookingPage,
  MobileChatPage,
  MobileConfirmedPage,
  MobileDashboardPage,
  MobileLoginPage,
} from "./index";

const meta: Meta = {
  title: "Simplecal/Screens/Mobile",
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj;

const Frame = ({ children }: { children: React.ReactNode }) => (
  <div
    style={{
      width: 380,
      height: 720,
      background: "var(--color-paper)",
      border: "1px solid var(--color-line)",
      borderRadius: 32,
      overflow: "hidden",
      boxShadow: "0 30px 80px -40px rgba(23,23,26,0.3)",
      display: "flex",
      flexDirection: "column",
    }}
  >
    {children}
  </div>
);

export const Booking: Story = {
  render: () => (
    <Frame>
      <MobileBookingPage />
    </Frame>
  ),
};
export const Chat: Story = {
  render: () => (
    <Frame>
      <MobileChatPage />
    </Frame>
  ),
};
export const Confirmed: Story = {
  render: () => (
    <Frame>
      <MobileConfirmedPage />
    </Frame>
  ),
};
export const Dashboard: Story = {
  render: () => (
    <Frame>
      <MobileDashboardPage />
    </Frame>
  ),
};
export const Login: Story = {
  render: () => (
    <Frame>
      <MobileLoginPage />
    </Frame>
  ),
};

export const AllFive: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 24 }}>
      <Frame>
        <MobileBookingPage />
      </Frame>
      <Frame>
        <MobileChatPage />
      </Frame>
      <Frame>
        <MobileConfirmedPage />
      </Frame>
      <Frame>
        <MobileDashboardPage />
      </Frame>
      <Frame>
        <MobileLoginPage />
      </Frame>
    </div>
  ),
};
