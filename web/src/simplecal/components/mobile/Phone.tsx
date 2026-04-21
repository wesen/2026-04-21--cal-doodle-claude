import React from "react";
import { PARTS } from "../../parts";

export function Phone({ children }: { children: React.ReactNode }) {
  return (
    <div data-part={PARTS.phone}>
      <div data-part={PARTS.phoneStatus}>
        <span>9:41</span>
        <span style={{ display: "flex", gap: 4, alignItems: "center" }}>
          <span style={{ letterSpacing: 1 }}>••••</span>
          <span>5G</span>
          <span
            style={{
              display: "inline-block",
              width: 16,
              height: 8,
              border: "1px solid var(--color-ink)",
              borderRadius: 2,
              position: "relative",
            }}
          >
            <span
              style={{
                position: "absolute",
                inset: 1,
                background: "var(--color-ink)",
                width: 11,
              }}
            />
          </span>
        </span>
      </div>
      {children}
    </div>
  );
}
