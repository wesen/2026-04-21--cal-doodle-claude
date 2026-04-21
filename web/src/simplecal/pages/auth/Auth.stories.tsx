import type { Meta, StoryObj } from "@storybook/react";
import { SignupPage, LoginPage, OnboardingPage } from "./index";

const meta: Meta = {
  title: "Simplecal/Screens/Auth",
  parameters: { layout: "fullscreen" },
};
export default meta;

type Story = StoryObj;

export const Signup: Story = { render: () => <SignupPage /> };
export const Login: Story = { render: () => <LoginPage /> };
export const Onboarding: Story = { render: () => <OnboardingPage /> };
