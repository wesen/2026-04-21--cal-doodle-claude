import type { Meta, StoryObj } from "@storybook/react";
import { ChatCard } from "./ChatCard";
import { Host } from "./Host";
import { Message } from "./Message";
import { Token } from "./Token";
import { Input } from "./Input";
import { Chip } from "./Chip";
import { PulseDots } from "./PulseDots";
import { Eyebrow } from "./Eyebrow";

const meta: Meta<typeof ChatCard> = {
  title: "Simplecal/Composites/ChatCard",
  component: ChatCard,
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof ChatCard>;

export const Default: Story = {
  render: () => (
    <ChatCard
      width={360}
      host={<Host blurb="Tell me when works in plain english, or pick a slot on the right." />}
      messages={
        <>
          <Message from="user" time="2:04">
            Free <Token tone="coral">fridays after 5</Token> and{" "}
            <Token tone="coral">saturdays before dinner</Token>.
          </Message>
          <Message from="bot" time="2:04" last>
            Reading as <Token tone="slate">Fri ≥ 17:00</Token> and{" "}
            <Token tone="slate">Sat &lt; 18:00</Token>. Found <b>4 openings</b>.
          </Message>
        </>
      }
      input={<Input placeholder='"any earlier?"' caret />}
      footer="⏎ send · ⌘⏎ book highlighted"
    />
  ),
};

export const Entry: Story = {
  render: () => (
    <ChatCard
      width={360}
      host={<Host blurb="Tell me when works in plain english, or pick a slot on the right." />}
      messages={
        <>
          <Message from="bot" time="now">
            Hi — when works for you? Plain english is fine.
          </Message>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 14 }}>
            {["evenings", "weekends", "mornings next week", "tomorrow afternoon"].map((s) => (
              <Chip key={s}>{s}</Chip>
            ))}
          </div>
        </>
      }
      input={<Input placeholder='"fri after 5 + sat morning"' caret />}
      footer="⏎ send · ⌘⏎ book highlighted"
    />
  ),
};

export const Parsing: Story = {
  render: () => (
    <ChatCard
      width={360}
      host={<Host blurb="Parsing your request…" />}
      messages={
        <>
          <Message from="user" time="2:04">
            free fridays after 5 and saturdays before dinner
          </Message>
          <Message from="bot" time="2:04">
            Reading as <Token tone="slate">Fri ≥ 17:00</Token> and{" "}
            <Token tone="slate">Sat &lt; 18:00</Token> …
          </Message>
          <div style={{ display: "flex", alignItems: "center", gap: 8, paddingTop: 4 }}>
            <PulseDots />
            <Eyebrow>Scanning calendar</Eyebrow>
          </div>
        </>
      }
      input={<Input placeholder="" caret />}
      footer="⏎ send · ⌘⏎ book highlighted"
    />
  ),
};

export const Confirmed: Story = {
  render: () => (
    <ChatCard
      width={360}
      host={<Host blurb="Friday 5:00 PM is yours for the next 10 minutes." />}
      messages={
        <>
          <Message from="bot" time="2:05" last>
            Got it — <Token tone="moss">Fri 5:00–5:30 PM</Token> is held. Confirm below?
          </Message>
        </>
      }
      input={<Input placeholder='"actually let me think"' />}
      footer="⏎ send · ⌘⏎ confirm"
    />
  ),
};

export const HostOnly: Story = {
  render: () => (
    <ChatCard width={320} host={<Host blurb="Book a time that works." />} />
  ),
};
