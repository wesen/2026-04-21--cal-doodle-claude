import type { Meta, StoryObj } from "@storybook/react";
import { FooterStrip } from "./FooterStrip";
import { Button } from "./Button";
import { Token } from "./Token";

const meta: Meta<typeof FooterStrip> = {
  title: "Simplecal/Primitives/FooterStrip",
  component: FooterStrip,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof FooterStrip>;

export const Booking: Story = {
  render: () => (
    <div style={{ width: 880 }}>
      <FooterStrip
        fields={[
          {
            label: "Selected",
            display: true,
            value: "Friday, April 24",
            sub: (
              <>
                <Token tone="moss">5:00 – 5:30 PM</Token> · Pacific · Zoom
              </>
            ),
          },
          { label: "Duration", value: "30 minutes" },
          { label: "Hold", value: <>Locked <Token tone="ochre" plain>10:00</Token></> },
        ]}
        actions={
          <>
            <Button>Back</Button>
            <Button variant="primary" size="lg">
              Continue →
            </Button>
          </>
        }
      />
    </div>
  ),
};

export const Minimal: Story = {
  render: () => (
    <div style={{ width: 560 }}>
      <FooterStrip
        fields={[
          { label: "Total", value: "$120", display: true },
          { label: "Tax", value: "$0" },
        ]}
      />
    </div>
  ),
};

export const NoActions: Story = {
  render: () => (
    <div style={{ width: 720 }}>
      <FooterStrip
        fields={[
          { label: "With", value: "Shawn Chen", display: true },
          { label: "When", value: "Fri, Apr 24 · 5 PM" },
          { label: "Where", value: "meet.zoom/s-chen" },
        ]}
      />
    </div>
  ),
};
