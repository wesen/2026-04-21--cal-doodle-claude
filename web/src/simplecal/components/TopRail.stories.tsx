import type { Meta, StoryObj } from "@storybook/react";
import { TopRail } from "./TopRail";
import { Eyebrow } from "./Eyebrow";

const meta: Meta<typeof TopRail> = {
  title: "Simplecal/Primitives/TopRail",
  component: TopRail,
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof TopRail>;

export const Booking: Story = {
  args: {
    section: "Booking",
    trailing: (
      <>
        <Eyebrow>Pacific · PDT</Eyebrow>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--color-ink-3)" }}>cal.me/shawn</div>
      </>
    ),
  },
};

export const Admin: Story = {
  args: {
    section: "Dashboard",
    trailing: (
      <div
        style={{
          width: 30,
          height: 30,
          borderRadius: "50%",
          background: "var(--color-ink)",
          color: "var(--color-card)",
          display: "grid",
          placeItems: "center",
          fontFamily: "var(--font-display)",
          fontSize: 13,
        }}
      >
        S
      </div>
    ),
  },
};

export const AuthSignupLink: Story = {
  args: {
    section: "Sign up",
    trailing: (
      <div style={{ fontSize: 13, color: "var(--color-ink-3)" }}>
        Already have an account?{" "}
        <span
          style={{
            color: "var(--color-ink)",
            borderBottom: "1px solid var(--color-ink)",
            paddingBottom: 1,
          }}
        >
          Log in
        </span>
      </div>
    ),
  },
};
