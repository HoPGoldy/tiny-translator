import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { invoke } from "@tauri-apps/api/core";
import { ProviderForm } from "./index";

const mockInvoke = vi.mocked(invoke);

const mockProvider = {
  id: "id-1",
  name: "OpenAI",
  base_url: "https://api.openai.com/v1",
  api_key: "sk-test",
  model: "gpt-4o-mini",
  is_active: true,
};

describe("ProviderForm", () => {
  it("renders all fields", () => {
    render(<ProviderForm onSave={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByLabelText(/名称/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Base URL/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/API Key/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/模型/i)).toBeInTheDocument();
  });

  it("calls save_provider invoke on submit", async () => {
    mockInvoke.mockResolvedValueOnce([]);
    const onSave = vi.fn();
    render(<ProviderForm onSave={onSave} onCancel={vi.fn()} />);

    fireEvent.change(screen.getByLabelText(/名称/i), { target: { value: "Test" } });
    fireEvent.change(screen.getByLabelText(/Base URL/i), { target: { value: "https://api.test.com/v1" } });
    fireEvent.change(screen.getByLabelText(/API Key/i), { target: { value: "sk-abc" } });
    fireEvent.change(screen.getByLabelText(/模型/i), { target: { value: "gpt-4" } });
    fireEvent.click(screen.getByRole("button", { name: /保存/i }));

    await waitFor(() => {
      expect(mockInvoke).toHaveBeenCalledWith("save_provider", expect.any(Object));
    });
  });

  it("shows validation errors for empty required fields", async () => {
    render(<ProviderForm onSave={vi.fn()} onCancel={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: /保存/i }));
    await waitFor(() => {
      expect(screen.getAllByText(/必填/i).length).toBeGreaterThan(0);
    });
  });

  it("pre-fills form in edit mode", () => {
    render(<ProviderForm provider={mockProvider} onSave={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByLabelText(/名称/i)).toHaveValue("OpenAI");
    expect(screen.getByLabelText(/模型/i)).toHaveValue("gpt-4o-mini");
  });
});
