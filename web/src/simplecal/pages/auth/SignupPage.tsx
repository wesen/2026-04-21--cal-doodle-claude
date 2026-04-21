import {
  Page,
  Stage,
  CenterCard,
  TopRail,
  Eyebrow,
  Button,
  Field,
} from "../../components";

export function SignupPage() {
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

          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 24 }}>
            <Button full style={{ padding: "10px 16px" }}>
              <span style={{ fontWeight: 600, marginRight: 6 }}>G</span> Continue with Google
            </Button>
            <Button full style={{ padding: "10px 16px" }}>
               Continue with Apple
            </Button>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              margin: "22px 0 16px",
              color: "var(--color-ink-3)",
            }}
          >
            <div style={{ flex: 1, height: 1, background: "var(--color-line)" }} />
            <Eyebrow>or email</Eyebrow>
            <div style={{ flex: 1, height: 1, background: "var(--color-line)" }} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Field label="Email" value="shawn@goodco.xyz" mono />
            <Field
              label="Your booking URL"
              value="cal.me/shawn"
              mono
              help={<span style={{ color: "var(--tone-moss)" }}>✓ available</span>}
            />
          </div>

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginTop: 18,
              fontSize: 12,
              color: "var(--color-ink-2)",
            }}
          >
            <div
              style={{
                width: 14,
                height: 14,
                border: "1px solid var(--color-ink)",
                borderRadius: 3,
                display: "grid",
                placeItems: "center",
                background: "var(--color-ink)",
              }}
            >
              <span style={{ color: "var(--color-card)", fontSize: 10 }}>✓</span>
            </div>
            <span>Connect Google Calendar on next step</span>
          </label>

          <Button variant="primary" full size="lg" style={{ marginTop: 22 }}>
            Create account →
          </Button>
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
