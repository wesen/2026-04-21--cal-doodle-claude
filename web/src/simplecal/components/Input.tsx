import React from "react";
import { PARTS } from "../parts";
import { Button } from "./Button";

interface InputProps {
  placeholder?: string;
  value?: string;
  caret?: boolean;
  action?: React.ReactNode | null;
  size?: "sm" | "md";
  onActionClick?: () => void;
}

export function Input({
  placeholder,
  value,
  caret,
  action = "Send",
  size = "md",
  onActionClick,
}: InputProps) {
  const filled = !!value;
  return (
    <div
      data-part={PARTS.input}
      {...(size !== "md" ? { "data-size": size } : {})}
    >
      <div
        data-part={PARTS.inputField}
        {...(filled ? { "data-filled": "true" } : {})}
      >
        {value || placeholder}
      </div>
      {caret && <div data-part={PARTS.inputCaret} />}
      {action && (
        <Button variant="primary" size="sm" onClick={onActionClick}>
          {action}
        </Button>
      )}
    </div>
  );
}
