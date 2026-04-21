import type { Meta, StoryObj } from "@storybook/react";
import {
  EntryPage,
  ParsingPage,
  ProposalsPage,
  SlotPickedPage,
  DetailsPage,
  ConflictPage,
  RefinePage,
  ConfirmedPage,
  EmptyPage,
} from "./index";

const meta: Meta = {
  title: "Simplecal/Screens/Booking",
  parameters: { layout: "fullscreen" },
};
export default meta;

type Story = StoryObj;

export const Entry: Story = { render: () => <EntryPage /> };
export const Parsing: Story = { render: () => <ParsingPage /> };
export const Proposals: Story = { render: () => <ProposalsPage /> };
export const SlotPicked: Story = { render: () => <SlotPickedPage /> };
export const Details: Story = { render: () => <DetailsPage /> };
export const Conflict: Story = { render: () => <ConflictPage /> };
export const Refine: Story = { render: () => <RefinePage /> };
export const Confirmed: Story = { render: () => <ConfirmedPage /> };
export const NoAvailability: Story = { render: () => <EmptyPage /> };
