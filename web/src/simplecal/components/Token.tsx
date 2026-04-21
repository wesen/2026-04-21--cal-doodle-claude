import React from "react";
import { PARTS } from "../parts";
import type { Tone } from "../types";

interface TokenProps {
  tone?: Tone;
  plain?: boolean;
  children: React.ReactNode;
}

export function Token({ tone = "coral", plain, children }: TokenProps) {
  return (
    <span
      data-part={PARTS.token}
      data-tone={tone}
      {...(plain ? { "data-plain": "true" } : {})}
    >
      {children}
    </span>
  );
}
