import { useState } from "react";
import {
  DashboardPage,
  EventTypesPage,
  AvailabilityPage,
  IntegrationsPage,
  SettingsPage,
} from "../pages/admin";
import { AuthGate } from "../auth/AuthGate";
import { useLogoutMutation, useMeQuery } from "../store/api";
import { Button } from "../components";

type Section = "dashboard" | "event-types" | "availability" | "integrations" | "settings";

const SECTIONS: Array<{ key: Section; label: string }> = [
  { key: "dashboard", label: "Dashboard" },
  { key: "event-types", label: "Event types" },
  { key: "availability", label: "Availability" },
  { key: "integrations", label: "Integrations" },
  { key: "settings", label: "Settings" },
];

function AdminShell() {
  const [section, setSection] = useState<Section>("dashboard");
  const [logout, logoutState] = useLogoutMutation();
  const meQ = useMeQuery();

  const Current =
    section === "dashboard"
      ? DashboardPage
      : section === "event-types"
        ? EventTypesPage
        : section === "availability"
          ? AvailabilityPage
          : section === "integrations"
            ? IntegrationsPage
            : SettingsPage;

  return (
    <>
      <div
        style={{
          position: "fixed",
          top: 12,
          right: 12,
          zIndex: 999,
          display: "flex",
          gap: 8,
          alignItems: "center",
        }}
      >
        <div
          style={{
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
          {SECTIONS.map((s) => (
            <button
              key={s.key}
              onClick={() => setSection(s.key)}
              style={{
                border: "none",
                background: section === s.key ? "var(--color-ink)" : "transparent",
                color: section === s.key ? "var(--color-card)" : "var(--color-ink-2)",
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
        {meQ.data && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => logout()}
            disabled={logoutState.isLoading}
          >
            {logoutState.isLoading ? "…" : "Log out"}
          </Button>
        )}
      </div>
      <Current />
    </>
  );
}

export function AdminApp() {
  return (
    <AuthGate>
      <AdminShell />
    </AuthGate>
  );
}
