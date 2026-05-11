import { Trash2 } from "lucide-react";
import type { HistoryEntry } from "../../types";

interface HistoryPanelProps {
  entries: HistoryEntry[];
  onSelect: (source: string) => void;
  onClear: () => void;
}

export function HistoryPanel({ entries, onSelect, onClear }: HistoryPanelProps) {
  const handleClear = () => {
    if (window.confirm("确定要清空所有翻译历史吗？")) {
      onClear();
    }
  };

  return (
    <div className="flex flex-col border-t border-zinc-200/70 bg-zinc-50/80" style={{ maxHeight: 180 }}>
      {/* Header */}
      <div className="flex items-center px-3 py-1.5 border-b border-zinc-100">
        <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider flex-1">
          历史记录
        </span>
        {entries.length > 0 && (
          <button
            className="flex items-center gap-1 text-[11px] text-red-400 hover:text-red-500 cursor-pointer transition-colors"
            onClick={handleClear}
          >
            <Trash2 size={11} />
            清空
          </button>
        )}
      </div>

      {/* List */}
      {entries.length === 0 ? (
        <p className="text-center text-[12px] text-zinc-300 py-4">暂无翻译记录</p>
      ) : (
        <ul className="overflow-y-auto flex-1">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="flex items-center gap-2 px-3 py-1.5 cursor-pointer hover:bg-indigo-50/60 border-b border-zinc-100/60 group transition-colors"
              onClick={() => onSelect(entry.source)}
            >
              <span className="text-[12px] text-zinc-600 truncate flex-1 group-hover:text-indigo-700">
                {entry.source}
              </span>
              <span className="text-zinc-300 text-[10px] shrink-0">→</span>
              <span className="text-[12px] text-zinc-400 truncate flex-1 group-hover:text-indigo-500">
                {entry.translation}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
