import { useEffect, useRef } from "react";
import { PARTS } from "../parts";
import { Button } from "./Button";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  placeholder?: string;
  action?: string;
  hint?: string;
  autoFocus?: boolean;
}

export function ChatInput({
  value,
  onChange,
  onSubmit,
  disabled,
  placeholder,
  action = "Send",
  hint,
  autoFocus,
}: ChatInputProps) {
  const taRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (autoFocus) taRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "0px";
    ta.style.height = `${Math.min(ta.scrollHeight, 200)}px`;
  }, [value]);

  return (
    <div data-part={PARTS.input}>
      <textarea
        ref={taRef}
        data-part={PARTS.inputField}
        {...(value ? { "data-filled": "true" } : {})}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        title={disabled ? hint : undefined}
        rows={1}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            if (!disabled && value.trim()) onSubmit();
          } else if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (!disabled && value.trim()) onSubmit();
          }
        }}
        style={{
          flex: 1,
          border: "none",
          outline: "none",
          background: "transparent",
          font: "inherit",
          resize: "none",
          padding: 0,
          minHeight: 18,
          maxHeight: 200,
          color: disabled ? "var(--color-ink-3)" : "var(--color-ink)",
        }}
      />
      <Button
        variant="primary"
        size="sm"
        disabled={disabled || !value.trim()}
        onClick={onSubmit}
        type="button"
      >
        {action}
      </Button>
    </div>
  );
}
