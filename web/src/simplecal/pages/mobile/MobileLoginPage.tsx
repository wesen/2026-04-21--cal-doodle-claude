import {
  Phone,
  Mark,
  Eyebrow,
  Button,
  Field,
} from "../../components";

export function MobileLoginPage() {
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
          Use social login or we'll email you a sign-in link.
        </div>

        <div
          style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 22 }}
        >
          <Button full style={{ padding: "12px 16px" }}>
            <span style={{ fontWeight: 600, marginRight: 6 }}>G</span> Continue with Google
          </Button>
          <Button full style={{ padding: "12px 16px" }}>
             Continue with Apple
          </Button>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            margin: "22px 0 14px",
            color: "var(--color-ink-3)",
          }}
        >
          <div style={{ flex: 1, height: 1, background: "var(--color-line)" }} />
          <Eyebrow>or email</Eyebrow>
          <div style={{ flex: 1, height: 1, background: "var(--color-line)" }} />
        </div>

        <Field label="Email" value="shawn@goodco.xyz" mono />
        <Button variant="primary" full size="lg" style={{ marginTop: 14 }}>
          Send magic link →
        </Button>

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
          <br />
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
      </div>
    </Phone>
  );
}
