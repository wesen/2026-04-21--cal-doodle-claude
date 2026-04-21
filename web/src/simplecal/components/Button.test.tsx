import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Button } from "./Button";

describe("Button", () => {
  it("renders with default variant and medium size", () => {
    render(<Button>Go</Button>);
    const b = screen.getByRole("button", { name: "Go" });
    expect(b.getAttribute("data-variant")).toBeNull();
    expect(b.getAttribute("data-size")).toBeNull();
  });

  it("exposes variant and size via data attributes", () => {
    render(
      <Button variant="primary" size="lg">
        Save
      </Button>,
    );
    const b = screen.getByRole("button", { name: "Save" });
    expect(b.getAttribute("data-variant")).toBe("primary");
    expect(b.getAttribute("data-size")).toBe("lg");
  });

  it("marks full-width via attribute", () => {
    render(<Button full>Wide</Button>);
    expect(screen.getByRole("button", { name: "Wide" }).getAttribute("data-full")).toBe(
      "true",
    );
  });
});
