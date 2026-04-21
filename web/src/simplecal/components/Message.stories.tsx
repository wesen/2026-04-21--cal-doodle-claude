import type { Meta, StoryObj } from "@storybook/react";
import { Message } from "./Message";
import { Token } from "./Token";

const meta: Meta<typeof Message> = {
  title: "Simplecal/Primitives/Message",
  component: Message,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof Message>;

export const Bot: Story = {
  args: {
    from: "bot",
    time: "2:04",
    children: "Hi — when works? Plain english is fine.",
  },
};

export const User: Story = {
  args: {
    from: "user",
    time: "2:05",
    children: "fri 5 pls",
  },
};

export const WithTokens: Story = {
  args: {
    from: "bot",
    time: "2:04",
    children: (
      <>
        Reading as <Token tone="slate">Fri ≥ 17:00</Token> and{" "}
        <Token tone="slate">Sat &lt; 18:00</Token>. Found <b>4 openings</b>.
      </>
    ),
  },
};

export const Last: Story = {
  args: {
    from: "bot",
    time: "2:05",
    last: true,
    children: "Got it — holding that now.",
  },
};

export const Conversation: Story = {
  render: () => (
    <div style={{ width: 360 }}>
      <Message from="bot" time="2:04">
        Hi — when works? Plain english is fine.
      </Message>
      <Message from="user" time="2:04">
        Free <Token tone="coral">fridays after 5</Token> and{" "}
        <Token tone="coral">saturdays before dinner</Token>.
      </Message>
      <Message from="bot" time="2:04">
        Reading as <Token tone="slate">Fri ≥ 17:00</Token> and{" "}
        <Token tone="slate">Sat &lt; 18:00</Token>. Found <b>4 openings</b>.
      </Message>
      <Message from="user" time="2:05">
        fri 5 pls
      </Message>
      <Message from="bot" time="2:05" last>
        Got it — <Token tone="moss">Fri 5:00–5:30 PM</Token> is held for 10 min.
      </Message>
    </div>
  ),
};
