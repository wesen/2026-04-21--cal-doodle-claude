import { useState } from "react";
import {
  Page,
  TopRail,
  SideNav,
  SectionHead,
  Card,
  Eyebrow,
  Toggle,
  Chip,
  Button,
  Token,
} from "../../components";
import { useAppSelector } from "../../store";
import {
  useGetWeeklyHoursQuery,
  useGetRulesQuery,
  useAddRuleMutation,
  useRemoveRuleMutation,
  useGetHostQuery,
} from "../../store/api";
import type { Tone } from "../../types";

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function fmtMin(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function Avatar({ initial = "S" }: { initial?: string }) {
  return (
    <div
      style={{
        width: 30,
        height: 30,
        borderRadius: "50%",
        background: "var(--color-ink)",
        color: "var(--color-card)",
        display: "grid",
        placeItems: "center",
        fontFamily: "var(--font-display)",
        fontSize: 13,
      }}
    >
      {initial}
    </div>
  );
}

export function AvailabilityPage() {
  const hostSlug = useAppSelector((s) => s.booking.hostSlug);
  const hostQ = useGetHostQuery(hostSlug);
  const hoursQ = useGetWeeklyHoursQuery(hostSlug);
  const rulesQ = useGetRulesQuery(hostSlug);
  const [addRule, addState] = useAddRuleMutation();
  const [removeRule] = useRemoveRuleMutation();

  const [draft, setDraft] = useState("");

  const hours = hoursQ.data ?? [];
  const rules = rulesQ.data ?? [];

  async function submitRule(e: React.FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    try {
      await addRule({ hostSlug, text }).unwrap();
      setDraft("");
    } catch {
      // addState.error rendered inline
    }
  }

  const hoursByDay = new Map<number, (typeof hours)[number]>();
  hours.forEach((h) => hoursByDay.set(h.day, h));

  return (
    <Page rail={<TopRail trailing={<Avatar initial={hostQ.data?.initial ?? "S"} />} />}>
      <div style={{ flex: 1, display: "flex", gap: 20, padding: 20, minHeight: 0 }}>
        <SideNav active="Availability" />
        <div
          style={{
            flex: 1,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 20,
            minHeight: 0,
          }}
        >
          {/* Left — weekly hours (read-only in v1) */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14, minHeight: 0 }}>
            <SectionHead eyebrow="Weekly hours" title="Default schedule" />
            <Card padded={false}>
              {DAY_LABELS.map((d, i) => {
                const row = hoursByDay.get(i);
                const enabled = !!row?.enabled;
                return (
                  <div
                    key={d}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "100px 1fr 110px 110px",
                      alignItems: "center",
                      gap: 12,
                      padding: "13px 20px",
                      borderBottom:
                        i < DAY_LABELS.length - 1 ? "1px solid var(--color-line-2)" : "none",
                      opacity: enabled ? 1 : 0.55,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Toggle on={enabled} />
                      <div style={{ fontWeight: 500, fontSize: 13 }}>{d}</div>
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        fontFamily: "var(--font-mono)",
                        color: "var(--color-ink-3)",
                      }}
                    >
                      {enabled ? `${fmtMin(row!.startMin)} – ${fmtMin(row!.endMin)}` : "—"}
                    </div>
                    <div
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 12,
                        padding: "6px 8px",
                        border: "1px solid var(--color-line)",
                        borderRadius: 4,
                        background: "var(--color-card)",
                        textAlign: "center",
                      }}
                    >
                      {enabled ? fmtMin(row!.startMin) : "—"}
                    </div>
                    <div
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 12,
                        padding: "6px 8px",
                        border: "1px solid var(--color-line)",
                        borderRadius: 4,
                        background: "var(--color-card)",
                        textAlign: "center",
                      }}
                    >
                      {enabled ? fmtMin(row!.endMin) : "—"}
                    </div>
                  </div>
                );
              })}
              {hoursQ.isLoading && hours.length === 0 && (
                <div style={{ padding: 20, fontSize: 12, color: "var(--color-ink-3)" }}>
                  Loading…
                </div>
              )}
            </Card>
            <Eyebrow>Timezone · {hostQ.data?.timezone ?? "—"}</Eyebrow>
            <div style={{ fontSize: 11, color: "var(--color-ink-3)" }}>
              Editing weekly hours in-place is deferred to a future ticket — today
              the source of truth is the <code>weekly_hours</code> seed in
              migration 0001.
            </div>
          </div>

          {/* Right — NL rules */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14, minHeight: 0 }}>
            <SectionHead eyebrow="AI rules" title="Teach me, in plain english" />
            <Card
              padded={false}
              style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}
            >
              <div
                style={{
                  padding: "14px 18px",
                  borderBottom: "1px solid var(--color-line-2)",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 6,
                  alignItems: "center",
                  minHeight: 48,
                }}
              >
                <Eyebrow style={{ marginRight: 4 }}>
                  Active · {rules.length}
                </Eyebrow>
                {rulesQ.isLoading && rules.length === 0 && (
                  <span style={{ fontSize: 12, color: "var(--color-ink-3)" }}>loading…</span>
                )}
                {!rulesQ.isLoading && rules.length === 0 && (
                  <span style={{ fontSize: 12, color: "var(--color-ink-3)" }}>
                    No rules yet — add one below.
                  </span>
                )}
                {rules.map((r) => (
                  <Chip
                    key={r.id}
                    tone={(r.tone ?? "slate") as Tone}
                    dismissible
                    onDismiss={() => removeRule({ hostSlug, id: r.id })}
                  >
                    {r.text}
                  </Chip>
                ))}
              </div>

              <div
                style={{
                  flex: 1,
                  padding: "14px 18px",
                  fontSize: 12,
                  color: "var(--color-ink-3)",
                }}
              >
                <Token tone="slate">
                  {rules.length === 0
                    ? "Try: 'no meetings before 10am' or 'fridays focus after 1pm'."
                    : "Rules layer on top of your weekly hours."}
                </Token>{" "}
                Chat-driven rule parsing is wired in Phase D5.
              </div>

              <form
                onSubmit={submitRule}
                style={{
                  padding: "12px 18px 16px",
                  borderTop: "1px solid var(--color-line-2)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder='"no back-to-back calls on tuesdays"'
                    disabled={addState.isLoading}
                    style={{
                      flex: 1,
                      fontFamily: "var(--font-sans)",
                      fontSize: 13,
                      border: "1px solid var(--color-line)",
                      borderRadius: 4,
                      padding: "8px 10px",
                    }}
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={addState.isLoading || !draft.trim()}
                  >
                    {addState.isLoading ? "…" : "Add"}
                  </Button>
                </div>
                {addState.isError && (
                  <div style={{ fontSize: 11, color: "var(--tone-ochre)" }}>
                    Couldn't save — try again.
                  </div>
                )}
                <div
                  style={{
                    fontSize: 11,
                    color: "var(--color-ink-3)",
                    letterSpacing: "-0.1px",
                  }}
                >
                  Rules layer on top of your weekly hours. Ask{" "}
                  <span style={{ color: "var(--color-ink-2)" }}>
                    "why couldn't they book tuesday?"
                  </span>{" "}
                  to see the trace.
                </div>
              </form>
            </Card>
          </div>
        </div>
      </div>
    </Page>
  );
}
