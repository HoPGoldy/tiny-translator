import { render } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Main } from "./Main";

describe("Main window layout", () => {
  it("root element should NOT have shadow-2xl class (causes arc artifact on transparent window)", () => {
    const { container } = render(<Main />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).not.toContain("shadow-2xl");
  });
});
