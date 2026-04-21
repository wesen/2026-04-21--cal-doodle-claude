import {
  Page,
  BookingBody,
  ChatCard,
  Host,
  Message,
  Token,
  SectionHead,
  Field,
  Button,
  Card,
} from "../../components";

export function DetailsPage() {
  return (
    <Page>
      <BookingBody
        chat={
          <ChatCard
            host={<Host blurb="Just a couple details and you're done." />}
            messages={
              <>
                <Message from="bot" time="2:05" last>
                  Your hold is <Token tone="moss">Fri 5:00–5:30 PM</Token>. Share a few details on
                  the right.
                </Message>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "14px 16px",
                    marginTop: 12,
                    border: "1px solid var(--color-line)",
                    borderRadius: 6,
                    background: "var(--color-paper)",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: 22,
                      color: "var(--tone-ochre)",
                      letterSpacing: 1,
                    }}
                  >
                    09:42
                  </div>
                  <div
                    style={{ fontSize: 12, color: "var(--color-ink-2)", letterSpacing: "-0.1px" }}
                  >
                    left to finish — we'll auto-extend if you're still typing.
                  </div>
                </div>
              </>
            }
            input={null}
          />
        }
        right={
          <>
            <SectionHead eyebrow="Step 2 of 2" title="Share a few details" />
            <Card>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 16,
                }}
              >
                <Field label="Your name" value="Marta Reyes" />
                <Field label="Email" value="marta@studio.co" mono />
                <Field
                  label="Company"
                  placeholder="Optional"
                  style={{ gridColumn: "span 2" }}
                />
                <Field
                  label="What's this about?"
                  value="Quarterly design review — want to show you the new onboarding flow."
                  style={{ gridColumn: "span 2" }}
                />
                <Field label="Phone" placeholder="Only if you'd prefer a call" mono />
                <Field label="Attendees (cc)" placeholder="teammate@…" mono />
              </div>
            </Card>
            <div
              style={{
                marginTop: "auto",
                display: "flex",
                gap: 8,
                alignItems: "center",
              }}
            >
              <div style={{ fontSize: 12, color: "var(--color-ink-3)", marginRight: "auto" }}>
                By continuing you agree to the host's booking policy.
              </div>
              <Button>Back</Button>
              <Button variant="primary" size="lg">
                Confirm booking →
              </Button>
            </div>
          </>
        }
      />
    </Page>
  );
}
