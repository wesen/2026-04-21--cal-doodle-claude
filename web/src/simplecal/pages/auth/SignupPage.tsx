import { useState } from "react";
import {
  Page,
  Stage,
  CenterCard,
  TopRail,
  Eyebrow,
  Button,
  Field,
} from "../../components";
import { useRequestMagicLinkMutation } from "../../store/api";

export function SignupPage() {
  const [email, setEmail] = useState("");
  const [slug, setSlug] = useState("");
  const [requestLink, state] = useRequestMagicLinkMutation();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      await requestLink({ email: email.trim() }).unwrap();
    } catch {
      // state.error rendered inline
    }
  }

  const sent = state.isSuccess;

  return (
    <Page
      rail={
        <TopRail
          trailing={
            <div style={{ fontSize: 13, color: "var(--color-ink-3)" }}>
              Already have an account?{" "}
              <span
                style={{
                  color: "var(--color-ink)",
                  borderBottom: "1px solid var(--color-ink)",
                  paddingBottom: 1,
                }}
              >
                Log in
              </span>
            </div>
          }
        />
      }
    >
      <Stage>
        <CenterCard width={420}>
          <Eyebrow>Create account</Eyebrow>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 32,
              fontWeight: 400,
              letterSpacing: "-1px",
              lineHeight: 1.05,
              marginTop: 6,
            }}
          >
            A booking page in two minutes.
          </div>
          <div
            style={{
              marginTop: 16,
              padding: "10px 12px",
              border: "1px dashed var(--color-line)",
              borderRadius: 6,
              background: "var(--color-paper)",
              fontSize: 12,
              color: "var(--color-ink-2)",
            }}
          >
            v1 note: new-host provisioning isn't wired yet. For now the magic-link
            flow works for existing hosts (e.g. <code>shawn@goodco.xyz</code>).
          </div>
          <form onSubmit={onSubmit} style={{ marginTop: 20 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <Field
                label="Email"
                type="email"
                value={email}
                onChange={setEmail}
                placeholder="you@domain.com"
                mono
                required
                disabled={state.isLoading || sent}
              />
              <Field
                label="Your booking URL (preview only)"
                value={slug}
                onChange={setSlug}
                placeholder="cal.me/your-handle"
                mono
                help={
                  <span style={{ color: "var(--color-ink-3)" }}>
                    Not wired in v1 — existing hosts only.
                  </span>
                }
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              full
              size="lg"
              style={{ marginTop: 22 }}
              disabled={state.isLoading || !email.trim()}
            >
              {state.isLoading ? "Sending…" : sent ? "Link sent ✓" : "Send magic link →"}
            </Button>
          </form>
          {sent && (
            <div
              style={{
                marginTop: 14,
                padding: "10px 12px",
                border: "1px solid var(--tone-moss)",
                borderRadius: 6,
                background: "color-mix(in oklab, var(--tone-moss) 12%, var(--color-paper))",
                fontSize: 12,
              }}
            >
              If that address belongs to an existing host, a magic link has been sent.
            </div>
          )}
          <div
            style={{
              marginTop: 14,
              fontSize: 11,
              color: "var(--color-ink-3)",
              lineHeight: 1.5,
            }}
          >
            By continuing you agree to our Terms and Privacy Policy. No credit card needed.
          </div>
        </CenterCard>
      </Stage>
    </Page>
  );
}
