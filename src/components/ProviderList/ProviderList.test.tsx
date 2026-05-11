import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { ProviderList } from "./index";
import type { Provider } from "../../types";

const mockProviders: Provider[] = [
  {
    id: "id-1",
    name: "OpenAI",
    base_url: "https://api.openai.com/v1",
    api_key: "sk-1",
    model: "gpt-4o-mini",
    is_active: true,
  },
  {
    id: "id-2",
    name: "Local LLM",
    base_url: "http://localhost:11434/v1",
    api_key: "",
    model: "llama3",
    is_active: false,
  },
];

describe("ProviderList", () => {
  it("renders provider list", () => {
    render(<ProviderList providers={mockProviders} onEdit={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText("OpenAI")).toBeInTheDocument();
    expect(screen.getByText("Local LLM")).toBeInTheDocument();
  });

  it("highlights active provider", () => {
    render(<ProviderList providers={mockProviders} onEdit={vi.fn()} onDelete={vi.fn()} />);
    const activeItem = screen.getByText("OpenAI").closest("li");
    expect(activeItem).toHaveAttribute("data-active", "true");
  });

  it("calls onDelete when delete button is clicked", () => {
    const onDelete = vi.fn();
    render(<ProviderList providers={mockProviders} onEdit={vi.fn()} onDelete={onDelete} />);
    const deleteBtns = screen.getAllByTitle(/删除/i);
    fireEvent.click(deleteBtns[0]);
    expect(onDelete).toHaveBeenCalledWith("id-1");
  });

  it("calls onEdit when provider item is clicked", () => {
    const onEdit = vi.fn();
    render(<ProviderList providers={mockProviders} onEdit={onEdit} onDelete={vi.fn()} />);
    fireEvent.click(screen.getByText("OpenAI"));
    expect(onEdit).toHaveBeenCalledWith(mockProviders[0]);
  });
});
