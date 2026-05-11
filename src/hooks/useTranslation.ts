import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { TranslationResponse } from "../types";

interface UseTranslationResult {
  result: TranslationResponse | null;
  isLoading: boolean;
  error: string | null;
}

export function useTranslation(text: string): UseTranslationResult {
  const [result, setResult] = useState<TranslationResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!text.trim()) {
      setResult(null);
      setError(null);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    invoke<TranslationResponse>("translate", { text })
      .then((res) => {
        if (!cancelled) {
          setResult(res);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(typeof err === "string" ? err : (err?.message ?? "Unknown error"));
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [text]);

  return { result, isLoading, error };
}
