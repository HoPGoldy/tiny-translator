import { useState, useRef, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useDebounce } from "../../hooks/useDebounce";
import { useTranslation } from "../../hooks/useTranslation";
import Database from "@tauri-apps/plugin-sql";

interface TranslateBoxProps {
  onHistoryAdd?: () => void;
  initialValue?: string;
}

export function TranslateBox({ onHistoryAdd, initialValue = "" }: TranslateBoxProps) {
  const [input, setInput] = useState(initialValue);
  const [lastSaved, setLastSaved] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const debouncedInput = useDebounce(input, 500);
  const { result, isLoading, error } = useTranslation(debouncedInput);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
    el.style.overflowY = el.scrollHeight > 200 ? "auto" : "hidden";
  }, [input]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
  };

  // Save to history when a new translation completes
  if (result && debouncedInput && !isLoading && debouncedInput !== lastSaved) {
    setLastSaved(debouncedInput);
    Database.load("sqlite:tiny-translator.db")
      .then((db) =>
        db.execute("INSERT INTO history (source, translation) VALUES (?, ?)", [
          debouncedInput,
          result.translation,
        ]),
      )
      .then(() => onHistoryAdd?.())
      .catch(() => {});
  }

  const showResult = isLoading || !!error || !!result;

  return (
    <div className="flex flex-col gap-2 p-3">
      <textarea
        ref={textareaRef}
        rows={1}
        className="w-full max-h-50 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-[13px] text-zinc-800 placeholder:text-zinc-400 resize-none outline-none transition-colors focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100 leading-relaxed overflow-y-hidden"
        placeholder="输入要翻译的文本..."
        value={input}
        onChange={handleInputChange}
      />

      {showResult && (
        <div
          data-testid="translation-output"
          className="max-h-75 rounded-lg border border-indigo-100 bg-indigo-50/60 px-3 py-2.5 text-[13px] text-indigo-900 leading-relaxed overflow-y-auto"
        >
          {isLoading && (
            <span className="flex items-center gap-1.5 text-zinc-400" data-testid="loading-spinner">
              <Loader2 size={13} className="animate-spin" />
              <span className="text-xs">翻译中...</span>
            </span>
          )}
          {error && <span className="text-red-500 text-xs">{error}</span>}
          {!isLoading && !error && result && (
            <>
              <span className="translation-text whitespace-pre-wrap">{result.translation}</span>
              {result.vocabulary.length > 0 && (
                <div className="mt-3 pt-3 border-t border-indigo-200/60 flex flex-col gap-1.5">
                  {result.vocabulary.map((item, i) => (
                    <div key={i} className="flex items-baseline gap-2 text-xs">
                      <span className="font-medium text-indigo-800">{item.source}</span>
                      <span className="text-indigo-400">→</span>
                      <span className="text-indigo-700">{item.target}</span>
                      <span className="text-indigo-400/70 ml-auto shrink-0">{item.pos}</span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
