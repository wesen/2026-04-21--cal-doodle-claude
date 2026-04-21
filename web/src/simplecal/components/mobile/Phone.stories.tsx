import type { Meta, StoryObj } from "@storybook/react";
import { Phone } from "./Phone";
import { MobileBar } from "./MobileBar";
import { BottomNav } from "./BottomNav";
import { Button } from "../Button";

const meta: Meta<typeof Phone> = {
  title: "Simplecal/Mobile/Phone",
  component: Phone,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof Phone>;

export const Empty: Story = {
  render: () => (
    <div style={{ width: 380, height: 720, border: "1px solid var(--color-line)", borderRadius: 32, overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <Phone>
        <div style={{ padding: 20, color: "var(--color-ink-3)", fontSize: 13 }}>
          Empty phone frame
        </div>
      </Phone>
    </div>
  ),
};

export const WithBars: Story = {
  render: () => (
    <div style={{ width: 380, height: 720, border: "1px solid var(--color-line)", borderRadius: 32, overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <Phone>
        <MobileBar title="Inbox" leading={<Button size="sm" variant="ghost">←</Button>} />
        <div style={{ flex: 1, padding: 20 }}>Content…</div>
        <BottomNav active="Book" />
      </Phone>
    </div>
  ),
};
