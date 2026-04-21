import { PARTS } from "../parts";
import { Eyebrow } from "./Eyebrow";

interface SideNavProps {
  active?: string;
  items?: string[];
  workspace?: string;
}

export function SideNav({
  active = "Dashboard",
  items = ["Dashboard", "Event types", "Availability", "Integrations", "Settings"],
  workspace = "Shawn Chen",
}: SideNavProps) {
  return (
    <div data-part={PARTS.sideNav}>
      <div data-part={PARTS.sideNavHead}>
        <Eyebrow>Workspace</Eyebrow>
        <div>{workspace}</div>
      </div>
      <div data-part={PARTS.divider} style={{ margin: "0 20px 10px" }} />
      {items.map((it) => (
        <button
          key={it}
          type="button"
          data-part={PARTS.sideNavItem}
          {...(it === active ? { "data-active": "true" } : {})}
        >
          {it}
        </button>
      ))}
    </div>
  );
}
