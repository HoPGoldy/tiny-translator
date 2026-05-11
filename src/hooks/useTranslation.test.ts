import { renderHook, act, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { invoke } from "@tauri-apps/api/core";
import { useTranslation } from "./useTranslation";

const mockInvoke = vi.mocked(invoke);

describe("useTranslation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does not invoke when input is empty", async () => {
    renderHook(() => useTranslation(""));
    await new Promise((r) => setTimeout(r, 0));
    expect(mockInvoke).not.toHaveBeenCalled();
  });

  it("invokes translate command with non-empty input", async () => {
    mockInvoke.mockResolvedValueOnce({ translation: "Hello", vocabulary: [] });
    const { result } = renderHook(() => useTranslation("你好"));
    await waitFor(() => {
      expect(mockInvoke).toHaveBeenCalledWith("translate", { text: "你好" });
    });
  });

  it("sets isLoading to true during request", async () => {
    let resolve: (v: unknown) => void;
    mockInvoke.mockImplementationOnce(
      () =>
        new Promise((r) => {
          resolve = r;
        }),
    );
    const { result } = renderHook(() => useTranslation("hello"));
    await waitFor(() => expect(result.current.isLoading).toBe(true));
    act(() => resolve({ translation: "你好", vocabulary: [] }));
  });

  it("sets result on success", async () => {
    mockInvoke.mockResolvedValueOnce({ translation: "你好", vocabulary: [] });
    const { result } = renderHook(() => useTranslation("hello"));
    await waitFor(() => {
      expect(result.current.result?.translation).toBe("你好");
    });
  });

  it("sets error on failure", async () => {
    mockInvoke.mockRejectedValueOnce(new Error("API error"));
    const { result } = renderHook(() => useTranslation("hello"));
    await waitFor(() => {
      expect(result.current.error).not.toBeNull();
    });
  });
});
