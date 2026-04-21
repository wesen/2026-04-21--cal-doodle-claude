import { useState } from "react";
import {
  MobileBookingPage,
  MobileChatPage,
  MobileConfirmedPage,
  MobileDashboardPage,
  MobileLoginPage,
} from "../pages/mobile";

const SCREENS = [
  { key: "booking", label: "Booking", Page: MobileBookingPage },
  { key: "chat", label: "Chat", Page: MobileChatPage },
  { key: "confirmed", label: "Confirmed", Page: MobileConfirmedPage },
  { key: "dashboard", label: "Dashboard", Page: MobileDashboardPage },
  { key: "login", label: "Login", Page: MobileLoginPage },
] as const;

export function MobileApp() {
  const [key, setKey] = useState<(typeof SCREENS)[number]["key"]>("booking");
  const Current = SCREENS.find((s) => s.key === key)!.Page;
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--color-paper)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingTop: 60,
        paddingBottom: 40,
      }}
    >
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
        {SCREENS.map((s) => (
          <button
            key={s.key}
            onClick={() => setKey(s.key)}
            style={{
              border: "none",
              background: key === s.key ? "var(--color-ink)" : "transparent",
              color: key === s.key ? "var(--color-card)" : "var(--color-ink-2)",
              padding: "4px 10px",
              borderRadius: 999,
              cursor: "pointer",
              fontFamily: "inherit",
              fontSize: "inherit",
              letterSpacing: 0.5,
              textTransform: "uppercase",
            }}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div
        style={{
          width: 380,
          height: 720,
          background: "var(--color-paper)",
          border: "1px solid var(--color-line)",
          borderRadius: 32,
          overflow: "hidden",
          boxShadow: "0 30px 80px -40px rgba(23,23,26,0.3)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Current />
      </div>
    </div>
  );
}
