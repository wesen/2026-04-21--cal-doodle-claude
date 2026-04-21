import { PARTS } from "../parts";

interface MarkProps {
  size?: number;
}

export function Mark({ size = 20 }: MarkProps) {
  return (
    <div data-part={PARTS.mark} style={{ fontSize: size }}>
      simple<span data-part={PARTS.markAccent}>cal</span>
    </div>
  );
}
