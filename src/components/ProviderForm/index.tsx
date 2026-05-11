import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { Provider } from "../../types";

interface ProviderFormProps {
  provider?: Provider;
  onSave: (providers: Provider[]) => void;
  onCancel: () => void;
}

interface FormErrors {
  name?: string;
  base_url?: string;
  api_key?: string;
  model?: string;
}

const inputClass =
  "w-full rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-[13px] text-zinc-800 placeholder:text-zinc-400 outline-none transition-colors focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100";

const labelClass = "block text-[12px] font-medium text-zinc-500 mb-1";

export function ProviderForm({ provider, onSave, onCancel }: ProviderFormProps) {
  const [name, setName] = useState(provider?.name ?? "");
  const [baseUrl, setBaseUrl] = useState(provider?.base_url ?? "");
  const [apiKey, setApiKey] = useState(provider?.api_key ?? "");
  const [model, setModel] = useState(provider?.model ?? "");
  const [isActive, setIsActive] = useState(provider?.is_active ?? false);
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!name.trim()) newErrors.name = "必填";
    if (!baseUrl.trim()) newErrors.base_url = "必填";
    if (!apiKey.trim()) newErrors.api_key = "必填";
    if (!model.trim()) newErrors.model = "必填";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const payload: Provider = {
      id: provider?.id ?? "",
      name: name.trim(),
      base_url: baseUrl.trim(),
      api_key: apiKey.trim(),
      model: model.trim(),
      is_active: isActive,
    };

    try {
      const result = await invoke<Provider[]>("save_provider", { provider: payload });
      onSave(result);
    } catch (err) {
      console.error("Failed to save provider:", err);
    }
  };

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <h2 className="text-[15px] font-semibold text-zinc-700">
        {provider ? "编辑 Provider" : "新增 Provider"}
      </h2>

      <div>
        <label htmlFor="name" className={labelClass}>
          名称
        </label>
        <input
          id="name"
          className={inputClass}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. OpenAI"
        />
        {errors.name && <p className="mt-1 text-[11px] text-red-500">{errors.name}</p>}
      </div>

      <div>
        <label htmlFor="base_url" className={labelClass}>
          Base URL
        </label>
        <input
          id="base_url"
          className={inputClass}
          value={baseUrl}
          onChange={(e) => setBaseUrl(e.target.value)}
          placeholder="https://api.openai.com/v1"
        />
        {errors.base_url && <p className="mt-1 text-[11px] text-red-500">{errors.base_url}</p>}
      </div>

      <div>
        <label htmlFor="api_key" className={labelClass}>
          API Key
        </label>
        <input
          id="api_key"
          type="password"
          className={inputClass}
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="sk-..."
        />
        {errors.api_key && <p className="mt-1 text-[11px] text-red-500">{errors.api_key}</p>}
      </div>

      <div>
        <label htmlFor="model" className={labelClass}>
          模型
        </label>
        <input
          id="model"
          className={inputClass}
          value={model}
          onChange={(e) => setModel(e.target.value)}
          placeholder="gpt-4o-mini"
        />
        {errors.model && <p className="mt-1 text-[11px] text-red-500">{errors.model}</p>}
      </div>

      <label className="flex items-center gap-2 cursor-pointer select-none">
        <input
          type="checkbox"
          className="rounded border-zinc-300 accent-indigo-600"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
        />
        <span className="text-[13px] text-zinc-600">设为激活</span>
      </label>

      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          className="flex-1 rounded-md bg-indigo-600 text-white text-[13px] font-semibold py-2 hover:bg-indigo-700 transition-colors cursor-pointer"
        >
          保存
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-md border border-zinc-200 text-zinc-600 text-[13px] py-2 hover:bg-zinc-50 transition-colors cursor-pointer"
        >
          取消
        </button>
      </div>
    </form>
  );
}
