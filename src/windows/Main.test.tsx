import { render } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Main } from "./Main";

describe("Main window layout", () => {
  it("root element should NOT have shadow-2xl class (causes arc artifact on transparent window)", () => {
    const { container } = render(<Main />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).not.toContain("shadow-2xl");
  });

  it("calls setSize via ResizeObserver to auto-fit window height to content", () => {
    // Arrange: capture the ResizeObserver callback so we can trigger it manually.
    // Must use a class because arrow functions cannot be used as constructors.
    let observerCallback: ResizeObserverCallback | null = null;
    const mockObserve = vi.fn();
    const mockDisconnect = vi.fn();

    class SpyResizeObserver {
      constructor(cb: ResizeObserverCallback) {
        observerCallback = cb;
      }
      observe = mockObserve;
      disconnect = mockDisconnect;
    }
    global.ResizeObserver = SpyResizeObserver as unknown as typeof ResizeObserver;

    const setSize = vi.fn().mockResolvedValue(undefined);
    vi.mocked(getCurrentWindow).mockReturnValue({
      setSize,
      onFocusChanged: vi.fn().mockResolvedValue(() => {}),
    } as ReturnType<typeof getCurrentWindow>);

    // Act: render and trigger the ResizeObserver callback
    render(<Main />);
    expect(mockObserve).toHaveBeenCalled();
    observerCallback!([], {} as ResizeObserver);

    // Assert: setSize must have been called to resize the window
    expect(setSize).toHaveBeenCalled();
  });
});
