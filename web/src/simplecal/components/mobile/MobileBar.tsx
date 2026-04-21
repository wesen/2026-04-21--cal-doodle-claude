import React from "react";
import { PARTS } from "../../parts";
import { Mark } from "../Mark";

interface MobileBarProps {
  title?: string;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
}

export function MobileBar({ title, leading, trailing }: MobileBarProps) {
  return (
    <div data-part={PARTS.mobileBar}>
      {leading}
      <div
        style={{
          fontFamily: title ? "var(--font-display)" : "var(--font-sans)",
          fontSize: title ? 20 : 14,
          fontWeight: 400,
          letterSpacing: "-0.4px",
          flex: 1,
        }}
      >
        {title || <Mark size={18} />}
      </div>
      {trailing}
    </div>
  );
}
