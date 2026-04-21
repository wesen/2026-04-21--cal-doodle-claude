import { useState } from "react";
import {
  Phone,
  Mark,
  Eyebrow,
  Button,
  Field,
} from "../../components";
import { useRequestMagicLinkMutation } from "../../store/api";

export function MobileLoginPage() {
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

  return (
    <Phone>
      <div style={{ padding: "30px 20px 16px" }}>
        <Mark size={22} />
      </div>
      <div
        style={{
          flex: 1,
          padding: "6px 20px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Eyebrow>Log in</Eyebrow>
        <div
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 30,
            fontWeight: 400,
            letterSpacing: "-1px",
            lineHeight: 1.05,
            marginTop: 6,
          }}
        >
          Welcome back.
        </div>
        <div
          style={{
            fontSize: 13,
            color: "var(--color-ink-2)",
            marginTop: 8,
            letterSpacing: "-0.1px",
          }}
        >
          We'll email you a sign-in link.
        </div>

        <form onSubmit={onSubmit} style={{ marginTop: 22 }}>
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
            style={{ marginTop: 14 }}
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
            Check your inbox (or server log in dev) for the magic link.
          </div>
        )}

        <div
          style={{
            marginTop: "auto",
            fontSize: 11,
            color: "var(--color-ink-3)",
            textAlign: "center",
            paddingBottom: 20,
            lineHeight: 1.5,
          }}
        >
          By continuing you agree to our Terms.
        </div>
      </div>
    </Phone>
  );
}
