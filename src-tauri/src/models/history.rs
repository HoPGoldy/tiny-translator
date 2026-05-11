use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(not(test), allow(dead_code))]
pub struct HistoryEntry {
    pub id: i64,
    pub source: String,
    pub translation: String,
    pub created_at: String,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_history_entry_serialize_deserialize() {
        let entry = HistoryEntry {
            id: 1,
            source: "你好".to_string(),
            translation: "Hello".to_string(),
            created_at: "2026-05-11T00:00:00".to_string(),
        };
        let json = serde_json::to_string(&entry).unwrap();
        let restored: HistoryEntry = serde_json::from_str(&json).unwrap();
        assert_eq!(restored.id, 1);
        assert_eq!(restored.source, "你好");
        assert_eq!(restored.translation, "Hello");
    }
}
