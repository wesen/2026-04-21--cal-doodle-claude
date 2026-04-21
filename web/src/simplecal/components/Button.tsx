import React from "react";
import { PARTS } from "../parts";

type Variant = "default" | "primary" | "ghost" | "destructive";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  full?: boolean;
  children: React.ReactNode;
}

export function Button({
  variant = "default",
  size = "md",
  full,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      data-part={PARTS.button}
      {...(variant !== "default" ? { "data-variant": variant } : {})}
      {...(size !== "md" ? { "data-size": size } : {})}
      {...(full ? { "data-full": "true" } : {})}
      {...rest}
    >
      {children}
    </button>
  );
}
