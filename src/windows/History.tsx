import { useState, useEffect, useCallback } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import Database from "@tauri-apps/plugin-sql";
import { Trash2, Clock } from "lucide-react";
import type { HistoryEntry } from "../types";

const DB_PATH = "sqlite:tiny-translator.db";

export function History() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);

  // Hide the window on close instead of destroying it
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

  const loadHistory = useCallback(async () => {
    try {
      const db = await Database.load(DB_PATH);
      const rows = await db.select<HistoryEntry[]>(
        "SELECT id, source, translation, created_at FROM history ORDER BY id DESC LIMIT 100",
      );
      setEntries(rows);
    } catch {}
  }, []);

  // Load history on mount and whenever the window gains focus
  useEffect(() => {
    loadHistory();
    let unlisten: (() => void) | undefined;
    getCurrentWindow()
      .onFocusChanged(({ payload: focused }) => {
        if (focused) loadHistory();
      })
      .then((fn) => {
        unlisten = fn;
      });
    return () => {
      unlisten?.();
    };
  }, [loadHistory]);

  const handleClear = async () => {
    if (!window.confirm("确定要清空所有翻译历史吗？")) return;
    try {
      const db = await Database.load(DB_PATH);
      await db.execute("DELETE FROM history");
      setEntries([]);
    } catch {}
  };

  return (
    <div className="h-screen flex flex-col bg-zinc-50 overflow-hidden">
      {/* Header */}
      <div className="shrink-0 flex items-center gap-3 px-6 py-4 border-b border-zinc-200 bg-white">
        <Clock size={18} className="text-indigo-500 shrink-0" />
        <div className="flex-1">
          <h1 className="text-[15px] font-bold text-zinc-900">翻译历史</h1>
          <p className="text-[12px] text-zinc-400">最近 100 条翻译记录</p>
        </div>
        {entries.length > 0 && (
          <button
            onClick={handleClear}
            className="flex items-center gap-1.5 text-[13px] text-red-400 hover:text-red-500 px-3 py-1.5 rounded-md hover:bg-red-50 transition-colors cursor-pointer"
          >
            <Trash2 size={13} />
            清空历史
          </button>
        )}
      </div>

      {/* List */}
      {entries.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-[13px] text-zinc-400">暂无翻译记录</p>
        </div>
      ) : (
        <ul className="flex-1 overflow-y-auto divide-y divide-zinc-100">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="flex items-start gap-3 px-6 py-3 hover:bg-indigo-50/50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <p className="text-[13px] text-zinc-700 truncate">{entry.source}</p>
                <p className="text-[12px] text-zinc-400 truncate mt-0.5">{entry.translation}</p>
              </div>
              {entry.created_at && (
                <span className="text-[10px] text-zinc-300 shrink-0 mt-1">
                  {new Date(entry.created_at).toLocaleString()}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
