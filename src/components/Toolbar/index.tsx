import { invoke } from "@tauri-apps/api/core";
import { Pin, PinOff, Settings } from "lucide-react";
import { cn } from "../../lib/utils";

interface ToolbarProps {
  activeProviderName: string | null;
  isPinned: boolean;
  onTogglePin: () => void;
}

export function Toolbar({ activeProviderName, isPinned, onTogglePin }: ToolbarProps) {
  const handleOpenSettings = () => {
    invoke("open_settings").catch(() => {});
  };

  return (
    <div
      className="flex items-center gap-2 px-3 py-2.5 bg-white/80 border-b border-zinc-200/60 select-none"
      data-tauri-drag-region
    >
      {/* drag region covers the whole bar */}
      <span
        className="text-[13px] font-semibold text-zinc-800 flex-1 pointer-events-none"
        data-tauri-drag-region
      >
        Tiny Translator
      </span>

      {activeProviderName ? (
        <span className="text-[11px] text-zinc-400 bg-zinc-100 rounded-full px-2 py-0.5 max-w-[110px] truncate pointer-events-none">
          {activeProviderName}
        </span>
      ) : (
        <span className="text-[11px] text-amber-500 bg-amber-50 rounded-full px-2 py-0.5 pointer-events-none">
          未配置
        </span>
      )}

      <button
        data-testid="pin-btn"
        aria-pressed={isPinned}
        onClick={onTogglePin}
        title={isPinned ? "取消置顶" : "置顶"}
        className={cn(
          "p-1.5 rounded-md transition-colors cursor-pointer",
          isPinned
            ? "text-indigo-600 bg-indigo-50 hover:bg-indigo-100"
            : "text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600",
        )}
      >
        {isPinned ? <Pin size={14} /> : <PinOff size={14} />}
      </button>

      <button
        data-testid="settings-btn"
        onClick={handleOpenSettings}
        title="设置"
        className="p-1.5 rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 transition-colors cursor-pointer"
      >
        <Settings size={14} />
      </button>
    </div>
  );
}
