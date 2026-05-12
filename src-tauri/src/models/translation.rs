use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct VocabItem {
    pub source: String,
    pub target: String,
    pub pos: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TranslationResponse {
    pub translation: String,
    pub vocabulary: Vec<VocabItem>,
}

impl TranslationResponse {
    pub fn fallback(raw: String) -> Self {
        Self {
            translation: raw,
            vocabulary: vec![],
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_translation_response_serialize_deserialize() {
        let resp = TranslationResponse {
            translation: "Hello".to_string(),
            vocabulary: vec![VocabItem {
                source: "Hello".to_string(),
                target: "你好".to_string(),
                pos: "感叹词".to_string(),
            }],
        };
        let json = serde_json::to_string(&resp).unwrap();
        let restored: TranslationResponse = serde_json::from_str(&json).unwrap();
        assert_eq!(restored.translation, "Hello");
        assert_eq!(restored.vocabulary.len(), 1);
    }

    #[test]
    fn test_fallback_creates_response_with_raw_text() {
        let resp = TranslationResponse::fallback("raw text".to_string());
        assert_eq!(resp.translation, "raw text");
        assert!(resp.vocabulary.is_empty());
    }
}
