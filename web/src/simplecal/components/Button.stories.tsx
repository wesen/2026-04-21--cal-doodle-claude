import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "./Button";

const meta: Meta<typeof Button> = {
  title: "Simplecal/Primitives/Button",
  component: Button,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof Button>;

export const Default: Story = { args: { children: "Continue" } };
export const Primary: Story = { args: { variant: "primary", children: "Confirm booking →" } };
export const Ghost: Story = { args: { variant: "ghost", children: "←" } };
export const Destructive: Story = { args: { variant: "destructive", children: "Delete account" } };

export const Small: Story = { args: { size: "sm", children: "Pick" } };
export const Medium: Story = { args: { size: "md", children: "Back" } };
export const Large: Story = { args: { size: "lg", children: "Add to calendar" } };

export const Full: Story = { args: { full: true, children: "Continue with Google" } };
export const FullPrimary: Story = {
  args: { variant: "primary", full: true, size: "lg", children: "Send magic link →" },
};

export const Matrix: Story = {
  render: () => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, auto)",
        gap: 10,
        alignItems: "center",
      }}
    >
      {(["default", "primary", "ghost", "destructive"] as const).map((v) =>
        (["sm", "md", "lg"] as const).map((s) => (
          <Button key={v + s} variant={v} size={s}>
            {v}/{s}
          </Button>
        )),
      )}
    </div>
  ),
};

export const Disabled: Story = { args: { children: "Saving…", disabled: true } };

export const DialogActions: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", width: 420 }}>
      <Button>Back</Button>
      <Button variant="primary" size="lg">
        Continue →
      </Button>
    </div>
  ),
};

export const CancelRow: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 8, alignItems: "center", width: 420 }}>
      <Button variant="ghost">Reschedule</Button>
      <Button variant="destructive">Cancel booking</Button>
    </div>
  ),
};
