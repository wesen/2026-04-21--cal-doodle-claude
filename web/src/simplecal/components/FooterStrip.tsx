import React from "react";
import { PARTS } from "../parts";
import { Eyebrow } from "./Eyebrow";

export interface FooterStripField {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  display?: boolean;
  minWidth?: number;
}

interface FooterStripProps {
  fields: FooterStripField[];
  actions?: React.ReactNode;
}

export function FooterStrip({ fields, actions }: FooterStripProps) {
  return (
    <div data-part={PARTS.footerStrip}>
      {fields.map((f, i) => (
        <React.Fragment key={i}>
          {i > 0 && <div data-part={PARTS.footerDivider} />}
          <div data-part={PARTS.footerField} style={{ minWidth: f.minWidth }}>
            <Eyebrow>{f.label}</Eyebrow>
            <div
              style={{
                fontFamily: f.display ? "var(--font-display)" : undefined,
                fontSize: f.display ? 22 : 14,
                fontWeight: f.display ? 400 : 500,
                letterSpacing: f.display ? "-0.5px" : "-0.1px",
                lineHeight: f.display ? 1.1 : 1.3,
              }}
            >
              {f.value}
            </div>
            {f.sub && (
              <div
                style={{
                  fontSize: 13,
                  color: "var(--color-ink-2)",
                  marginTop: 2,
                  letterSpacing: "-0.1px",
                }}
              >
                {f.sub}
              </div>
            )}
          </div>
        </React.Fragment>
      ))}
      {actions && <div data-part={PARTS.footerActions}>{actions}</div>}
    </div>
  );
}
