import { Trash2, Zap } from "lucide-react";
import { cn } from "../../lib/utils";
import type { Provider } from "../../types";

interface ProviderListProps {
  providers: Provider[];
  onEdit: (provider: Provider) => void;
  onDelete: (id: string) => void;
}

export function ProviderList({ providers, onEdit, onDelete }: ProviderListProps) {
  if (providers.length === 0) {
    return <p className="text-sm text-zinc-400 text-center py-8">暂无 Provider，点击「新增」添加</p>;
  }

  return (
    <ul className="flex flex-col gap-1.5">
      {providers.map((provider) => (
        <li
          key={provider.id}
          data-active={provider.is_active ? "true" : undefined}
          className={cn(
            "flex items-center gap-2 px-3 py-2.5 rounded-lg border cursor-pointer transition-all group",
            provider.is_active
              ? "border-indigo-200 bg-indigo-50 text-indigo-900"
              : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50",
          )}
          onClick={() => onEdit(provider)}
        >
          {provider.is_active && <Zap size={13} className="text-indigo-500 shrink-0" />}
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-[13px] font-medium truncate">{provider.name}</span>
            <span className="text-[11px] text-zinc-400 truncate">{provider.model}</span>
          </div>
          {provider.is_active && (
            <span className="text-[10px] font-semibold text-indigo-500 bg-indigo-100 rounded-full px-2 py-0.5 shrink-0">
              激活
            </span>
          )}
          <button
            className="p-1 rounded text-zinc-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all cursor-pointer shrink-0"
            title="删除"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(provider.id);
            }}
          >
            <Trash2 size={13} />
          </button>
        </li>
      ))}
    </ul>
  );
}
