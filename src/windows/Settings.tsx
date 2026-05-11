import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Plus } from "lucide-react";
import { ProviderList } from "../components/ProviderList";
import { ProviderForm } from "../components/ProviderForm";
import type { Provider } from "../types";

export function Settings() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [editingProvider, setEditingProvider] = useState<Provider | undefined>(undefined);
  const [showForm, setShowForm] = useState(false);

  const loadProviders = async () => {
    try {
      const result = await invoke<Provider[]>("get_providers");
      setProviders(result);
    } catch {}
  };

  useEffect(() => {
    loadProviders();
  }, []);

  const handleEdit = (provider: Provider) => {
    setEditingProvider(provider);
    setShowForm(true);
  };

  const handleNew = () => {
    setEditingProvider(undefined);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const result = await invoke<Provider[]>("delete_provider", { id });
      setProviders(result);
    } catch {}
  };

  const handleSave = (updated: Provider[]) => {
    setProviders(updated);
    setShowForm(false);
  };

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-lg font-bold text-zinc-900">AI Provider 设置</h1>
            <p className="text-[13px] text-zinc-400 mt-0.5">管理翻译 AI 服务提供商</p>
          </div>
          <button
            onClick={handleNew}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600 text-white text-[13px] font-semibold px-3.5 py-2 hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            <Plus size={14} />
            新增
          </button>
        </div>

        <div className="flex gap-5">
          {/* Provider list */}
          <div className="flex-1 min-w-0">
            <ProviderList providers={providers} onEdit={handleEdit} onDelete={handleDelete} />
          </div>

          {/* Form panel */}
          {showForm && (
            <div className="w-72 shrink-0 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
              <ProviderForm
                provider={editingProvider}
                onSave={handleSave}
                onCancel={() => setShowForm(false)}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
