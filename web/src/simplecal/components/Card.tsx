import React from "react";
import { PARTS } from "../parts";

interface CardProps {
  padded?: boolean;
  children: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
}

export function Card({ padded = true, children, style, className }: CardProps) {
  return (
    <div
      data-part={PARTS.card}
      {...(padded ? { "data-padded": "true" } : {})}
      className={className}
      style={style}
    >
      {children}
    </div>
  );
}

export function CenterCard({
  children,
  width = 440,
  style,
}: {
  children: React.ReactNode;
  width?: number;
  style?: React.CSSProperties;
}) {
  return (
    <div data-part={PARTS.centerCard} style={{ width, ...style }}>
      {children}
    </div>
  );
}
