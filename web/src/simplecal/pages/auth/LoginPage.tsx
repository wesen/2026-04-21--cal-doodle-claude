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

export function LoginPage() {
  const [email, setEmail] = useState("");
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
  const networkError = state.isError;

  return (
    <Page
      rail={
        <TopRail
          trailing={
            <div style={{ fontSize: 13, color: "var(--color-ink-3)" }}>
              New here?{" "}
              <span
                style={{
                  color: "var(--color-ink)",
                  borderBottom: "1px solid var(--color-ink)",
                  paddingBottom: 1,
                }}
              >
                Create account
              </span>
            </div>
          }
        />
      }
    >
      <Stage>
        <CenterCard width={400}>
          <Eyebrow>Log in</Eyebrow>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 32,
              fontWeight: 400,
              letterSpacing: "-1px",
              marginTop: 6,
            }}
          >
            Welcome back.
          </div>
          <form onSubmit={onSubmit} style={{ marginTop: 24 }}>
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
            <Button
              type="submit"
              variant="primary"
              full
              size="lg"
              style={{ marginTop: 16 }}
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
                color: "var(--color-ink)",
              }}
            >
              Check your inbox (or the server log in dev) for a magic-link email. The link expires in 15 minutes.
            </div>
          )}
          {networkError && (
            <div
              style={{
                marginTop: 14,
                padding: "10px 12px",
                border: "1px solid var(--tone-ochre)",
                borderRadius: 6,
                background: "color-mix(in oklab, var(--tone-ochre) 12%, var(--color-paper))",
                fontSize: 12,
                color: "var(--color-ink)",
              }}
            >
              Couldn't reach the server. Try again in a moment.
            </div>
          )}
          <div
            style={{
              fontSize: 12,
              color: "var(--color-ink-3)",
              marginTop: 16,
              textAlign: "center",
            }}
          >
            No passwords. We'll email you a sign-in link.
          </div>
        </CenterCard>
      </Stage>
    </Page>
  );
}
