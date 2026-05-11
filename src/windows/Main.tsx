import { useState, useEffect, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import Database from "@tauri-apps/plugin-sql";
import { Toolbar } from "../components/Toolbar";
import { TranslateBox } from "../components/TranslateBox";
import { HistoryPanel } from "../components/HistoryPanel";
import type { Provider, HistoryEntry } from "../types";

const DB_PATH = "sqlite:tiny-translator.db";

async function getDb() {
  return Database.load(DB_PATH);
}

export function Main() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [isPinned, setIsPinned] = useState(true);
  const [selectedSource, setSelectedSource] = useState("");

  const activeProvider = providers.find((p) => p.is_active) ?? null;

  const loadProviders = useCallback(async () => {
    try {
      const result = await invoke<Provider[]>("get_providers");
      setProviders(result);
    } catch {}
  }, []);

  const loadHistory = useCallback(async () => {
    try {
      const db = await getDb();
      const rows = await db.select<HistoryEntry[]>(
        "SELECT id, source, translation, created_at FROM history ORDER BY id DESC LIMIT 50",
      );
      setHistory(rows);
    } catch {}
  }, []);

  useEffect(() => {
    loadProviders();
    loadHistory();
  }, [loadProviders, loadHistory]);

  const handleTogglePin = async () => {
    try {
      const newState = await invoke<boolean>("toggle_always_on_top");
      setIsPinned(newState);
    } catch {}
  };

  const handleClearHistory = async () => {
    try {
      const db = await getDb();
      await db.execute("DELETE FROM history");
      setHistory([]);
    } catch {}
  };

  return (
    <div className="w-[480px] h-[580px] flex flex-col bg-white/95 backdrop-blur-xl rounded-xl border border-zinc-200/60 shadow-2xl overflow-hidden">
      <Toolbar
        activeProviderName={activeProvider?.name ?? null}
        isPinned={isPinned}
        onTogglePin={handleTogglePin}
      />
      <TranslateBox initialValue={selectedSource} onHistoryAdd={loadHistory} />
      <HistoryPanel entries={history} onSelect={setSelectedSource} onClear={handleClearHistory} />
    </div>
  );
}
