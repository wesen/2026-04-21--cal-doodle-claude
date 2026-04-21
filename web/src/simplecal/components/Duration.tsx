import { PARTS } from "../parts";

interface DurationProps {
  value?: string;
  options?: string[];
  onChange?: (v: string) => void;
}

export function Duration({
  value = "30m",
  options = ["15m", "30m", "45m"],
  onChange,
}: DurationProps) {
  return (
    <div data-part={PARTS.duration}>
      {options.map((o) => (
        <button
          key={o}
          type="button"
          data-part={PARTS.durationOption}
          {...(o === value ? { "data-active": "true" } : {})}
          onClick={() => onChange?.(o)}
        >
          {o}
        </button>
      ))}
    </div>
  );
}
