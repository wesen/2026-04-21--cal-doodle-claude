import { PARTS } from "../../parts";

type Item = readonly [label: string, glyph: string];
const DEFAULTS: Item[] = [
  ["Book", "◐"],
  ["Chat", "◈"],
  ["Meetings", "◇"],
  ["Me", "◉"],
];

export function BottomNav({ active = "Book" }: { active?: string }) {
  return (
    <div data-part={PARTS.bottomNav}>
      {DEFAULTS.map(([label, glyph]) => (
        <button
          key={label}
          type="button"
          data-part={PARTS.bottomNavItem}
          {...(label === active ? { "data-active": "true" } : {})}
          style={{ background: "none" }}
        >
          <span>{glyph}</span>
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}
