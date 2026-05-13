import { invoke } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Pin, PinOff, Settings, Clock } from "lucide-react";
import { cn } from "../../lib/utils";

interface ToolbarProps {
  activeProviderName: string | null;
  isPinned: boolean;
  onTogglePin: () => void;
  isVisible: boolean;
}

export function Toolbar({ activeProviderName, isPinned, onTogglePin, isVisible }: ToolbarProps) {
  const handleOpenSettings = () => {
    invoke("open_settings").catch(console.error);
  };

  const handleOpenHistory = () => {
    invoke("open_history").catch(console.error);
  };

  const handleDragStart = (e: React.MouseEvent) => {
    if (e.buttons === 1) {
      getCurrentWindow().startDragging();
    }
  };

  return (
    <div className={cn("overflow-hidden", isVisible ? "max-h-12" : "max-h-0")}>
      <div className="flex items-center gap-2 px-3 py-2.5 bg-white/80 border-t border-zinc-200/60 select-none">
        <span
          className="text-[13px] font-semibold text-zinc-800 flex-1 cursor-default"
          onMouseDown={handleDragStart}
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
          data-testid="history-btn"
          onClick={handleOpenHistory}
          title="翻译历史"
          className="p-1.5 rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 transition-colors cursor-pointer"
        >
          <Clock size={14} />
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
    </div>
  );
}
