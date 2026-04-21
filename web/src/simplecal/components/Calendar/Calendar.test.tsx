import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { Calendar } from "./Calendar";
import type { ProposalSlot } from "../../types";

function mount(slots: ProposalSlot[] = [], width = 880, height = 560) {
  return render(
    <div data-widget="simplecal">
      <Calendar width={width} height={height} slots={slots} />
    </div>,
  );
}

describe("Calendar", () => {
  it("renders 7 day headers by default", () => {
    const { container } = mount();
    const heads = container.querySelectorAll('[data-part="cal-day-head"]');
    expect(heads).toHaveLength(7);
  });

  it("renders one slot per proposal", () => {
    const slots: ProposalSlot[] = [
      { day: 0, hour: 1, mins: 30, label: "A" },
      { day: 1, hour: 2, mins: 45, label: "B" },
      { day: 3, hour: 3, mins: 60, label: "C" },
    ];
    const { container } = mount(slots);
    const nodes = container.querySelectorAll('[data-part="cal-slot"]');
    expect(nodes).toHaveLength(3);
  });

  it("positions slots based on day+hour offsets", () => {
    const slots: ProposalSlot[] = [
      { day: 0, hour: 0, mins: 60, label: "first" },
      { day: 6, hour: 9, mins: 60, label: "last" },
    ];
    const { container } = mount(slots);
    const [first, last] = container.querySelectorAll('[data-part="cal-slot"]');
    const firstLeft = Number((first as HTMLElement).style.left.replace("px", ""));
    const lastLeft = Number((last as HTMLElement).style.left.replace("px", ""));
    expect(lastLeft).toBeGreaterThan(firstLeft);
    const firstTop = Number((first as HTMLElement).style.top.replace("px", ""));
    const lastTop = Number((last as HTMLElement).style.top.replace("px", ""));
    expect(lastTop).toBeGreaterThan(firstTop);
  });

  it("marks selected slot with data attribute", () => {
    const { container } = mount([
      { day: 0, hour: 0, mins: 30, label: "held", selected: true },
    ]);
    const slot = container.querySelector('[data-part="cal-slot"]');
    expect(slot?.getAttribute("data-selected")).toBe("true");
  });

  it("applies dim attribute when dim prop is set", () => {
    const { container } = render(
      <div data-widget="simplecal">
        <Calendar width={800} height={500} dim />
      </div>,
    );
    const cal = container.querySelector('[data-part="calendar"]');
    expect(cal?.getAttribute("data-dim")).toBe("true");
  });

  it("uses tone attribute on coloured proposals", () => {
    const { container } = mount([
      { day: 2, hour: 2, mins: 60, label: "slate slot", tone: "slate" },
    ]);
    const slot = container.querySelector('[data-part="cal-slot"]');
    expect(slot?.getAttribute("data-tone")).toBe("slate");
  });
});
