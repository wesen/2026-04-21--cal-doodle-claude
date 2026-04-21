import { PARTS } from "../parts";

export function Toggle({ on, onClick }: { on?: boolean; onClick?: () => void }) {
  return (
    <button
      type="button"
      data-part={PARTS.toggle}
      {...(on ? { "data-on": "true" } : {})}
      onClick={onClick}
      style={{ background: "none", padding: 0 }}
    >
      <span data-part={PARTS.toggleThumb} />
    </button>
  );
}
