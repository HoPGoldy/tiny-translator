import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { invoke } from "@tauri-apps/api/core";
import { Toolbar } from "./index";

const mockInvoke = vi.mocked(invoke);

describe("Toolbar", () => {
  it("shows active provider name", () => {
    render(<Toolbar activeProviderName="OpenAI" isPinned={false} onTogglePin={vi.fn()} />);
    expect(screen.getByText("OpenAI")).toBeInTheDocument();
  });

  it("shows placeholder when no provider", () => {
    render(<Toolbar activeProviderName={null} isPinned={false} onTogglePin={vi.fn()} />);
    expect(screen.getByText(/未配置/i)).toBeInTheDocument();
  });

  it("calls onTogglePin when pin button is clicked", () => {
    const onTogglePin = vi.fn();
    render(<Toolbar activeProviderName="OpenAI" isPinned={false} onTogglePin={onTogglePin} />);
    fireEvent.click(screen.getByTestId("pin-btn"));
    expect(onTogglePin).toHaveBeenCalled();
  });

  it("pin button shows active state when pinned", () => {
    render(<Toolbar activeProviderName="OpenAI" isPinned={true} onTogglePin={vi.fn()} />);
    expect(screen.getByTestId("pin-btn")).toHaveAttribute("aria-pressed", "true");
  });

  it("calls open_settings when settings button is clicked", async () => {
    mockInvoke.mockResolvedValueOnce(undefined);
    render(<Toolbar activeProviderName="OpenAI" isPinned={false} onTogglePin={vi.fn()} />);
    fireEvent.click(screen.getByTestId("settings-btn"));
    expect(mockInvoke).toHaveBeenCalledWith("open_settings");
  });
});
