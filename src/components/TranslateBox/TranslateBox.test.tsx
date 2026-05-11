import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { TranslateBox } from "./index";

// Mock hooks
vi.mock("../../hooks/useDebounce", () => ({
  useDebounce: (v: string) => v,
}));

vi.mock("../../hooks/useTranslation", () => ({
  useTranslation: vi.fn(),
}));

import { useTranslation } from "../../hooks/useTranslation";
const mockUseTranslation = vi.mocked(useTranslation);

describe("TranslateBox", () => {
  it("renders input and output areas", () => {
    mockUseTranslation.mockReturnValue({ result: null, isLoading: false, error: null });
    render(<TranslateBox />);
    expect(screen.getByPlaceholderText(/输入要翻译/i)).toBeInTheDocument();
    expect(screen.getByTestId("translation-output")).toBeInTheDocument();
  });

  it("shows loading spinner when isLoading is true", () => {
    mockUseTranslation.mockReturnValue({ result: null, isLoading: true, error: null });
    render(<TranslateBox />);
    expect(screen.getByTestId("loading-spinner")).toBeInTheDocument();
  });

  it("shows translation result when result is available", () => {
    mockUseTranslation.mockReturnValue({
      result: { translation: "Hello world", vocabulary: [] },
      isLoading: false,
      error: null,
    });
    render(<TranslateBox />);
    expect(screen.getByText("Hello world")).toBeInTheDocument();
  });

  it("shows error message when error is set", () => {
    mockUseTranslation.mockReturnValue({
      result: null,
      isLoading: false,
      error: "API error",
    });
    render(<TranslateBox />);
    expect(screen.getByText(/API error/i)).toBeInTheDocument();
  });

  it("clears result when input is emptied", () => {
    mockUseTranslation.mockReturnValue({
      result: { translation: "Hello", vocabulary: [] },
      isLoading: false,
      error: null,
    });
    const { rerender } = render(<TranslateBox />);
    mockUseTranslation.mockReturnValue({ result: null, isLoading: false, error: null });
    rerender(<TranslateBox />);
    expect(screen.queryByText("Hello")).not.toBeInTheDocument();
  });
});
