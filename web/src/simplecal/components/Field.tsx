import React from "react";
import { PARTS } from "../parts";
import { Eyebrow } from "./Eyebrow";

interface FieldProps {
  label: string;
  value?: React.ReactNode;
  placeholder?: string;
  help?: React.ReactNode;
  mono?: boolean;
  style?: React.CSSProperties;
}

export function Field({ label, value, placeholder, help, mono, style }: FieldProps) {
  const empty = !value;
  return (
    <div data-part={PARTS.field} style={style}>
      <Eyebrow>{label}</Eyebrow>
      <div
        data-part={PARTS.fieldValue}
        {...(mono ? { "data-mono": "true" } : {})}
        {...(empty ? { "data-empty": "true" } : {})}
      >
        {value || placeholder || " "}
      </div>
      {help && <div data-part={PARTS.fieldHelp}>{help}</div>}
    </div>
  );
}
