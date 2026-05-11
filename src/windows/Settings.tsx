import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { ArrowLeft, Plus } from "lucide-react";
import { ProviderList } from "../components/ProviderList";
import { ProviderForm } from "../components/ProviderForm";
import type { Provider } from "../types";

export function Settings() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [editingProvider, setEditingProvider] = useState<Provider | undefined>(undefined);
  const [showForm, setShowForm] = useState(false);

  // Intercept the native close button: hide the window instead of destroying it,
  // so open_settings can show it again next time.
  useEffect(() => {
    let unlisten: (() => void) | undefined;
    getCurrentWindow()
      .onCloseRequested((e) => {
        e.preventDefault();
        getCurrentWindow().hide();
      })
      .then((fn) => {
        unlisten = fn;
      });
    return () => {
      unlisten?.();
    };
  }, []);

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
    <div className="h-screen flex flex-col bg-zinc-50 overflow-hidden">
      {showForm ? (
        /* ── Form view ── */
        <>
          <div className="shrink-0 flex items-center gap-3 px-6 py-4 border-b border-zinc-200 bg-white">
            <button
              onClick={() => setShowForm(false)}
              className="p-1.5 rounded-md text-zinc-500 hover:text-zinc-800 hover:bg-zinc-100 transition-colors cursor-pointer"
            >
              <ArrowLeft size={16} />
            </button>
            <div>
              <h1 className="text-[15px] font-bold text-zinc-900">
                {editingProvider ? "编辑 Provider" : "新增 Provider"}
              </h1>
              <p className="text-[12px] text-zinc-400">配置翻译 AI 服务提供商</p>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-5">
            <div className="max-w-md mx-auto">
              <ProviderForm
                provider={editingProvider}
                onSave={handleSave}
                onCancel={() => setShowForm(false)}
              />
            </div>
          </div>
        </>
      ) : (
        /* ── List view ── */
        <>
          <div className="shrink-0 flex items-center justify-between px-6 py-4 border-b border-zinc-200 bg-white">
            <div>
              <h1 className="text-[15px] font-bold text-zinc-900">AI Provider 设置</h1>
              <p className="text-[12px] text-zinc-400 mt-0.5">管理翻译 AI 服务提供商</p>
            </div>
            <button
              onClick={handleNew}
              className="flex items-center gap-1.5 rounded-lg bg-indigo-600 text-white text-[13px] font-semibold px-3.5 py-2 hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              <Plus size={14} />
              新增
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-5">
            <div className="max-w-xl mx-auto">
              <ProviderList providers={providers} onEdit={handleEdit} onDelete={handleDelete} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
