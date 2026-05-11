export interface Provider {
  id: string;
  name: string;
  base_url: string;
  api_key: string;
  model: string;
  is_active: boolean;
}

export interface VocabItem {
  word: string;
  meaning: string;
}

export interface TranslationResponse {
  translation: string;
  vocabulary: VocabItem[];
}

export interface HistoryEntry {
  id: number;
  source: string;
  translation: string;
  created_at: string;
}
