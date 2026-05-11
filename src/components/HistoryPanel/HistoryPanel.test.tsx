import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { HistoryPanel } from "./index";
import type { HistoryEntry } from "../../types";

const mockEntries: HistoryEntry[] = [
  { id: 2, source: "Hello", translation: "你好", created_at: "2026-05-11T12:30:00" },
  { id: 1, source: "Apple", translation: "苹果", created_at: "2026-05-11T12:28:00" },
];

describe("HistoryPanel", () => {
  it("renders history list", () => {
    render(<HistoryPanel entries={mockEntries} onSelect={vi.fn()} onClear={vi.fn()} />);
    expect(screen.getByText("Hello")).toBeInTheDocument();
    expect(screen.getByText("Apple")).toBeInTheDocument();
  });

  it("calls onSelect with source text when item is clicked", () => {
    const onSelect = vi.fn();
    render(<HistoryPanel entries={mockEntries} onSelect={onSelect} onClear={vi.fn()} />);
    fireEvent.click(screen.getByText("Hello"));
    expect(onSelect).toHaveBeenCalledWith("Hello");
  });

  it("shows confirm dialog and calls onClear when clear button clicked", () => {
    const onClear = vi.fn();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<HistoryPanel entries={mockEntries} onSelect={vi.fn()} onClear={onClear} />);
    fireEvent.click(screen.getByText(/清空/i));
    expect(window.confirm).toHaveBeenCalled();
    expect(onClear).toHaveBeenCalled();
  });

  it("shows empty state when no entries", () => {
    render(<HistoryPanel entries={[]} onSelect={vi.fn()} onClear={vi.fn()} />);
    expect(screen.getByText(/暂无翻译记录/i)).toBeInTheDocument();
  });
});
