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
  onChange?: (value: string) => void;
  type?: "text" | "email" | "tel";
  textarea?: boolean;
  required?: boolean;
  disabled?: boolean;
}

export function Field({
  label,
  value,
  placeholder,
  help,
  mono,
  style,
  onChange,
  type = "text",
  textarea,
  required,
  disabled,
}: FieldProps) {
  const editable = !!onChange;
  const empty = !value;
  const stringValue = typeof value === "string" ? value : "";
  const dataAttrs: Record<string, string> = {};
  if (mono) dataAttrs["data-mono"] = "true";
  if (!editable && empty) dataAttrs["data-empty"] = "true";

  return (
    <div data-part={PARTS.field} style={style}>
      <Eyebrow>{label}</Eyebrow>
      {editable ? (
        textarea ? (
          <textarea
            data-part={PARTS.fieldValue}
            {...dataAttrs}
            value={stringValue}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            rows={3}
            onChange={(e) => onChange!(e.target.value)}
            style={{ font: "inherit", resize: "vertical" }}
          />
        ) : (
          <input
            data-part={PARTS.fieldValue}
            {...dataAttrs}
            type={type}
            value={stringValue}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            onChange={(e) => onChange!(e.target.value)}
            style={{ font: "inherit" }}
          />
        )
      ) : (
        <div data-part={PARTS.fieldValue} {...dataAttrs}>
          {value || placeholder || " "}
        </div>
      )}
      {help && <div data-part={PARTS.fieldHelp}>{help}</div>}
    </div>
  );
}
