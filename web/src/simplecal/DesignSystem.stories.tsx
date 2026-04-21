import type { Meta, StoryObj } from "@storybook/react";
import {
  Button,
  Eyebrow,
  Token,
  Chip,
  Duration,
  Input,
  Field,
  Message,
  Card,
  CenterCard,
  SectionHead,
  Host,
  ChatCard,
  Calendar,
  WeekHead,
  Summary,
  FooterStrip,
  SideNav,
  Mark,
  PulseDots,
  Toggle,
} from "./components";
import { DEFAULT_PROPOSALS } from "./data/fixtures";

const meta: Meta = {
  title: "Simplecal/Design System",
  parameters: { layout: "fullscreen" },
};
export default meta;

type Story = StoryObj;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section
      style={{
        padding: "24px 32px",
        borderBottom: "1px solid var(--color-line)",
      }}
    >
      <Eyebrow>{title}</Eyebrow>
      <div style={{ marginTop: 14, display: "flex", flexWrap: "wrap", gap: 16, alignItems: "flex-start" }}>
        {children}
      </div>
    </section>
  );
}

export const Tokens: Story = {
  render: () => (
    <div
      style={{
        background: "var(--color-paper)",
        minHeight: "100vh",
        color: "var(--color-ink)",
      }}
    >
      <div style={{ padding: "32px 32px 12px" }}>
        <Mark size={36} />
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 36,
            fontWeight: 400,
            letterSpacing: "-1.1px",
            lineHeight: 1.05,
            marginTop: 8,
          }}
        >
          The simplecal design system
        </h1>
        <p
          style={{
            fontSize: 14,
            color: "var(--color-ink-2)",
            maxWidth: 640,
            lineHeight: 1.5,
            marginTop: 8,
          }}
        >
          Minimal-modern · inset cards · Fraunces display + Helvetica body + JetBrains Mono eyebrows.
          Accents (coral / slate / moss / ochre) appear only in text and selection states — never in chrome.
        </p>
      </div>

      <Section title="Neutrals">
        {(["ink", "ink-2", "ink-3", "ink-4", "line", "line-2", "paper", "card"] as const).map((k) => (
          <div key={k} style={{ width: 90 }}>
            <div
              style={{
                width: 90,
                height: 60,
                background: `var(--color-${k})`,
                border: "1px solid var(--color-line)",
                borderRadius: 6,
              }}
            />
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 10,
                letterSpacing: 1,
                marginTop: 6,
                color: "var(--color-ink-3)",
              }}
            >
              {k}
            </div>
          </div>
        ))}
      </Section>

      <Section title="Accents">
        {(["coral", "slate", "moss", "ochre"] as const).map((t) => (
          <div key={t} style={{ width: 120 }}>
            <div
              style={{
                width: 120,
                height: 60,
                background: `var(--tone-${t})`,
                borderRadius: 6,
              }}
            />
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 10,
                letterSpacing: 1,
                marginTop: 6,
                color: "var(--color-ink-3)",
              }}
            >
              {t}
            </div>
          </div>
        ))}
      </Section>

      <Section title="Typography">
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 42, letterSpacing: "-1.2px" }}>
            Fraunces display 42
          </div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 28, letterSpacing: "-0.8px" }}>
            Fraunces display 28
          </div>
          <div style={{ fontFamily: "var(--font-sans)", fontSize: 14 }}>
            Helvetica body 14 — everything that isn't a title.
          </div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: 1 }}>
            JetBrains Mono eyebrow 11
          </div>
        </div>
      </Section>

      <Section title="Buttons">
        <Button>Default</Button>
        <Button variant="primary">Primary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Destructive</Button>
        <Button size="sm">Small</Button>
        <Button size="lg" variant="primary">
          Large primary
        </Button>
      </Section>

      <Section title="Inputs & fields">
        <div style={{ width: 360 }}>
          <Input placeholder='"fri after 5 + sat morning"' caret />
        </div>
        <Field label="Email" value="marta@studio.co" mono />
        <Duration value="30m" />
        <Toggle on />
      </Section>

      <Section title="Tokens & chips">
        <Token tone="coral">user voice</Token>
        <Token tone="slate">parsed</Token>
        <Token tone="moss">confirmed</Token>
        <Token tone="ochre">hold</Token>
        <Chip>suggestion</Chip>
        <Chip tone="slate" dismissible>
          rule
        </Chip>
      </Section>

      <Section title="Message list">
        <div style={{ width: 420 }}>
          <Message from="user" time="2:04">
            Free <Token tone="coral">fridays after 5</Token>.
          </Message>
          <Message from="bot" time="2:04" last>
            Found <b>4 openings</b>.
          </Message>
        </div>
      </Section>

      <Section title="Loading indicator">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <PulseDots />
          <Eyebrow>Scanning calendar</Eyebrow>
        </div>
      </Section>

      <Section title="Cards">
        <Card style={{ width: 280 }}>
          <Eyebrow>Profile</Eyebrow>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 22, marginTop: 4 }}>
            Shawn Chen
          </div>
        </Card>
        <CenterCard width={280}>
          <Eyebrow>CenterCard</Eyebrow>
          <div style={{ fontSize: 14, marginTop: 4 }}>Used for auth, confirmed, empty.</div>
        </CenterCard>
        <div style={{ width: 260 }}>
          <SectionHead eyebrow="Account" title="Settings" />
        </div>
      </Section>

      <Section title="ChatCard">
        <ChatCard
          width={360}
          host={<Host blurb="Tell me when works in plain english." />}
          messages={
            <Message from="bot" time="now" last>
              Hi — when works for you?
            </Message>
          }
          input={<Input placeholder='"fri after 5"' caret />}
          footer="⏎ send"
        />
      </Section>

      <Section title="Calendar">
        <Calendar width={700} height={380} slots={DEFAULT_PROPOSALS} />
      </Section>

      <Section title="WeekHead + Summary">
        <div style={{ width: 640 }}>
          <WeekHead />
          <div style={{ height: 12 }} />
          <Summary
            dot="coral"
            lead={
              <span>
                4 proposals ·{" "}
                <Token tone="coral" plain>
                  tap to select
                </Token>
              </span>
            }
            trail="Picks: Fri 5 · Fri 6 · Sat 11 · Sat 3"
          />
        </div>
      </Section>

      <Section title="FooterStrip">
        <div style={{ width: 720 }}>
          <FooterStrip
            fields={[
              {
                label: "Selected",
                display: true,
                value: "Fri, Apr 24",
                sub: <Token tone="moss">5:00 – 5:30 PM</Token>,
              },
              { label: "Duration", value: "30 minutes" },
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
      </Section>

      <Section title="SideNav">
        <SideNav active="Availability" />
      </Section>
    </div>
  ),
};

export const ThemeSwap: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 20, padding: 24, flexWrap: "wrap" }}>
      {(["default", "warm"] as const).map((t) => (
        <div key={t} data-widget="simplecal" data-theme={t} style={{ display: "contents" }}>
          <Card style={{ width: 360, background: "var(--color-card)" }}>
            <Eyebrow>Theme — {t}</Eyebrow>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 24, marginTop: 6 }}>
              Fri, Apr 24
            </div>
            <div style={{ fontSize: 14, color: "var(--color-ink-2)", marginTop: 6 }}>
              <Token tone="moss">5:00 – 5:30 PM</Token> · Pacific · Zoom
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
              <Button variant="primary">Confirm →</Button>
              <Button>Back</Button>
            </div>
          </Card>
        </div>
      ))}
    </div>
  ),
};
