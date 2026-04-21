import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { Token } from "./Token";

describe("Token", () => {
  it("renders tone attribute", () => {
    const { container } = render(<Token tone="slate">x</Token>);
    expect(container.querySelector('[data-part="token"]')?.getAttribute("data-tone")).toBe("slate");
  });
  it("applies plain attribute when set", () => {
    const { container } = render(
      <Token tone="coral" plain>
        x
      </Token>,
    );
    expect(container.querySelector('[data-part="token"]')?.getAttribute("data-plain")).toBe("true");
  });
});
