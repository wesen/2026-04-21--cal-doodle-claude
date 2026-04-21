import React from "react";
import { PARTS } from "../parts";
import type { Tone } from "../types";

interface ChipProps {
  tone?: Tone;
  dismissible?: boolean;
  density?: "default" | "sm";
  children: React.ReactNode;
  onDismiss?: () => void;
}

export function Chip({ tone, dismissible, density = "default", children, onDismiss }: ChipProps) {
  return (
    <div
      data-part={PARTS.chip}
      {...(density !== "default" ? { "data-density": density } : {})}
    >
      {tone && <span data-part={PARTS.chipDot} data-tone={tone} />}
      {children}
      {dismissible && (
        <span
          data-part={PARTS.chipDismiss}
          role={onDismiss ? "button" : undefined}
          tabIndex={onDismiss ? 0 : undefined}
          onClick={onDismiss}
          style={onDismiss ? { cursor: "pointer" } : undefined}
        >
          ×
        </span>
      )}
    </div>
  );
}
