import React from "react";
import { PARTS } from "../parts";
import type { Tone } from "../types";

type EyebrowTone = Tone | "ink-2" | "ink-4";

interface EyebrowProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: EyebrowTone;
}

export function Eyebrow({ tone, children, ...rest }: EyebrowProps) {
  return (
    <div data-part={PARTS.eyebrow} {...(tone ? { "data-tone": tone } : {})} {...rest}>
      {children}
    </div>
  );
}
