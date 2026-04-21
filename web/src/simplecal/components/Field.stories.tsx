import type { Meta, StoryObj } from "@storybook/react";
import { Field } from "./Field";

const meta: Meta<typeof Field> = {
  title: "Simplecal/Primitives/Field",
  component: Field,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof Field>;

export const Default: Story = { args: { label: "Your name", value: "Marta Reyes" } };
export const Placeholder: Story = {
  args: { label: "Company", placeholder: "Optional" },
};
export const Mono: Story = {
  args: { label: "Email", value: "marta@studio.co", mono: true },
};
export const WithHelp: Story = {
  args: {
    label: "Your booking URL",
    value: "cal.me/shawn",
    mono: true,
    help: <span style={{ color: "var(--tone-moss)" }}>✓ available</span>,
  },
};
export const Long: Story = {
  args: {
    label: "What's this about?",
    value: "Quarterly design review — want to show you the new onboarding flow.",
  },
};

export const Grid: Story = {
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, width: 520 }}>
      <Field label="Your name" value="Marta Reyes" />
      <Field label="Email" value="marta@studio.co" mono />
      <Field label="Company" placeholder="Optional" style={{ gridColumn: "span 2" }} />
      <Field label="What's this about?" value="Design review" style={{ gridColumn: "span 2" }} />
      <Field label="Phone" placeholder="Only if you'd prefer a call" mono />
      <Field label="Attendees (cc)" placeholder="teammate@…" mono />
    </div>
  ),
};

export const Stacked: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, width: 360 }}>
      <Field label="Email" value="shawn@goodco.xyz" mono />
      <Field label="Timezone" value="Pacific · PDT" />
      <Field label="Language" value="English" />
      <Field label="Date format" value="Apr 24, 2026" />
    </div>
  ),
};
