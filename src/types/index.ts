export interface Provider {
  id: string;
  name: string;
  base_url: string;
  api_key: string;
  model: string;
  is_active: boolean;
}

export interface VocabItem {
  source: string;
  target: string;
  pos: string;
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
