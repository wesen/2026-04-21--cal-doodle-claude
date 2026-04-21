import {
  Page,
  Stage,
  CenterCard,
  TopRail,
  Eyebrow,
  Button,
  Field,
} from "../../components";

export function LoginPage() {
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
          <Field label="Email" value="shawn@goodco.xyz" mono />
          <Button variant="primary" full size="lg" style={{ marginTop: 16 }}>
            Send magic link →
          </Button>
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
