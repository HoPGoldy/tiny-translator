import { useState, useEffect, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Toolbar } from "../components/Toolbar";
import { TranslateBox } from "../components/TranslateBox";
import type { Provider } from "../types";

export function Main() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [isPinned, setIsPinned] = useState(true);

  const activeProvider = providers.find((p) => p.is_active) ?? null;

  const loadProviders = useCallback(async () => {
    try {
      const result = await invoke<Provider[]>("get_providers");
      setProviders(result);
    } catch {}
  }, []);

  useEffect(() => {
    loadProviders();
  }, [loadProviders]);

  useEffect(() => {
    const win = getCurrentWindow();
    let unlisten: (() => void) | undefined;
    win
      .onFocusChanged(({ payload: focused }) => {
        if (focused) loadProviders();
      })
      .then((fn) => {
        unlisten = fn;
      });
    return () => {
      unlisten?.();
    };
  }, [loadProviders]);

  const handleTogglePin = async () => {
    try {
      const newState = await invoke<boolean>("toggle_always_on_top");
      setIsPinned(newState);
    } catch {}
  };

  return (
    <div className="w-[480px] h-[580px] flex flex-col bg-white/95 backdrop-blur-xl rounded-xl border border-zinc-200/60 shadow-2xl overflow-hidden">
      <Toolbar
        activeProviderName={activeProvider?.name ?? null}
        isPinned={isPinned}
        onTogglePin={handleTogglePin}
      />
      <TranslateBox />
    </div>
  );
}
