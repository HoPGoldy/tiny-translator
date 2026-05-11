use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Provider {
    pub id: String,
    pub name: String,
    pub base_url: String,
    pub api_key: String,
    pub model: String,
    pub is_active: bool,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_provider_serialize_deserialize() {
        let provider = Provider {
            id: "test-id".to_string(),
            name: "OpenAI".to_string(),
            base_url: "https://api.openai.com/v1".to_string(),
            api_key: "sk-test".to_string(),
            model: "gpt-4o-mini".to_string(),
            is_active: true,
        };
        let json = serde_json::to_string(&provider).unwrap();
        let restored: Provider = serde_json::from_str(&json).unwrap();
        assert_eq!(restored.id, provider.id);
        assert_eq!(restored.name, provider.name);
        assert_eq!(restored.is_active, provider.is_active);
    }
}
