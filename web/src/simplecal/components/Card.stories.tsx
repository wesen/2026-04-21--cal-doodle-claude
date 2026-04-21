import type { Meta, StoryObj } from "@storybook/react";
import { Card, CenterCard } from "./Card";
import { Eyebrow } from "./Eyebrow";
import { Field } from "./Field";

const meta: Meta<typeof Card> = {
  title: "Simplecal/Primitives/Card",
  component: Card,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof Card>;

export const Default: Story = {
  args: {
    children: (
      <>
        <Eyebrow>Profile</Eyebrow>
        <div style={{ marginTop: 8, fontSize: 14 }}>Simple card content</div>
      </>
    ),
    style: { width: 320 },
  },
};

export const Unpadded: Story = {
  args: {
    padded: false,
    style: { width: 320 },
    children: (
      <div style={{ padding: 24 }}>
        <Eyebrow>Unpadded</Eyebrow>
        <div style={{ marginTop: 8 }}>Provide your own padding inside.</div>
      </div>
    ),
  },
};

export const WithForm: Story = {
  args: {
    style: { width: 420 },
    children: (
      <>
        <Eyebrow>Notifications</Eyebrow>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
            marginTop: 14,
          }}
        >
          <Field label="Email" value="shawn@goodco.xyz" mono />
          <Field label="Timezone" value="Pacific · PDT" />
        </div>
      </>
    ),
  },
};

export const CenterCardStory: StoryObj<typeof CenterCard> = {
  name: "CenterCard",
  render: () => (
    <CenterCard width={420}>
      <Eyebrow>Centered card</Eyebrow>
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 28,
          letterSpacing: "-0.8px",
          marginTop: 6,
        }}
      >
        Welcome back.
      </div>
      <div style={{ fontSize: 13, color: "var(--color-ink-2)", marginTop: 8 }}>
        Use social login or we'll email you a sign-in link.
      </div>
    </CenterCard>
  ),
};
