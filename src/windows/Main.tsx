import { useState, useEffect, useCallback, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { LogicalSize } from "@tauri-apps/api/window";
import { Toolbar } from "../components/Toolbar";
import { TranslateBox } from "../components/TranslateBox";
import type { Provider } from "../types";

export function Main() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [isPinned, setIsPinned] = useState(true);
  const [isFocused, setIsFocused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isToolbarVisible = isFocused || isHovered;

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
        setIsFocused(focused);
        if (focused) loadProviders();
      })
      .then((fn) => {
        unlisten = fn;
      });
    return () => {
      unlisten?.();
    };
  }, [loadProviders]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const win = getCurrentWindow();
    const observer = new ResizeObserver(() => {
      const h = Math.ceil(el.getBoundingClientRect().height);
      win.setSize(new LogicalSize(480, h));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleTogglePin = async () => {
    try {
      const newState = await invoke<boolean>("toggle_always_on_top");
      setIsPinned(newState);
    } catch {}
  };

  return (
    <div
      ref={containerRef}
      className="w-120 flex flex-col bg-white/95 backdrop-blur-xl rounded-xl border border-zinc-200/60 overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <TranslateBox />
      <Toolbar
        activeProviderName={activeProvider?.name ?? null}
        isPinned={isPinned}
        onTogglePin={handleTogglePin}
        isVisible={isToolbarVisible}
      />
    </div>
  );
}
