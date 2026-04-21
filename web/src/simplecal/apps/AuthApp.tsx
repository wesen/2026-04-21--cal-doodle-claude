import { useState } from "react";
import { SignupPage, LoginPage, OnboardingPage } from "../pages/auth";

type Section = "signup" | "login" | "onboarding";

export function AuthApp() {
  const [section, setSection] = useState<Section>("login");

  const Current =
    section === "signup"
      ? SignupPage
      : section === "login"
        ? LoginPage
        : OnboardingPage;

  return (
    <>
      <div
        style={{
          position: "fixed",
          top: 12,
          right: 12,
          zIndex: 999,
          display: "flex",
          gap: 4,
          padding: 4,
          background: "var(--color-card)",
          border: "1px solid var(--color-line)",
          borderRadius: 999,
          boxShadow: "var(--shadow-card)",
          fontFamily: "var(--font-mono)",
          fontSize: 11,
        }}
      >
        {(["signup", "login", "onboarding"] as const).map((k) => (
          <button
            key={k}
            onClick={() => setSection(k)}
            style={{
              border: "none",
              background: section === k ? "var(--color-ink)" : "transparent",
              color: section === k ? "var(--color-card)" : "var(--color-ink-2)",
              padding: "4px 10px",
              borderRadius: 999,
              cursor: "pointer",
              fontFamily: "inherit",
              fontSize: "inherit",
              letterSpacing: 0.5,
              textTransform: "uppercase",
            }}
          >
            {k}
          </button>
        ))}
      </div>
      <Current />
    </>
  );
}
