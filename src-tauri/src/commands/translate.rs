use crate::error::{AppError, AppResult};
use crate::models::provider::Provider;
use crate::models::translation::TranslationResponse;
use tauri_plugin_store::StoreExt;

// ─── Pure logic helpers (fully testable) ─────────────────────────────────────

/// Returns true if the text contains at least one CJK character.
pub fn detect_chinese(text: &str) -> bool {
    text.chars().any(|c| ('\u{4E00}'..='\u{9FFF}').contains(&c))
}

/// Strips markdown code fences if present, e.g. ```json ... ```
pub fn strip_markdown_fence(raw: &str) -> &str {
    let trimmed = raw.trim();
    // Handle ```json ... ``` or ``` ... ```
    if let Some(inner) = trimmed.strip_prefix("```") {
        let inner = inner
            .strip_prefix("json")
            .unwrap_or(inner)
            .trim_start_matches('\n')
            .trim_start_matches('\r');
        if let Some(end) = inner.rfind("```") {
            return inner[..end].trim();
        }
    }
    trimmed
}

/// Parses the AI response into TranslationResponse, with fallback.
pub fn parse_response(raw: &str) -> TranslationResponse {
    let cleaned = strip_markdown_fence(raw);
    serde_json::from_str::<TranslationResponse>(cleaned)
        .unwrap_or_else(|_| TranslationResponse::fallback(raw.trim().to_string()))
}

/// Builds the translation prompt based on detected language.
pub fn build_prompt(text: &str, is_chinese: bool) -> String {
    let direction = if is_chinese {
        "translate to English"
    } else {
        "translate to Chinese"
    };
    format!(
        r#"You are a professional translator. {direction}.
- Return ONLY valid JSON, no markdown code blocks, no extra text.
- The "vocabulary" array should ONLY include words or phrases at CET-4 level or above (i.e., not everyday basic words). Skip common words like "now", "let", "make", "get", articles, prepositions, and other elementary vocabulary.
- Only include idiomatic phrases or collocations worth noting as a whole unit (e.g. "have a complete picture"). Do NOT split sentences into every individual word.
- Keep the list concise: typically 2–5 items, maximum 8.
- Each item: {{"source": "<original word/phrase>", "target": "<translated word/phrase>", "pos": "<中文词性，如：名词、动词、动词短语、时间短语>"}}
- The "pos" field MUST always be written in Chinese.
- Format:
{{"translation": "...", "vocabulary": [{{"source": "...", "target": "...", "pos": "..."}}]}}

Text to translate:
{text}"#
    )
}

// ─── Tauri command ────────────────────────────────────────────────────────────

#[tauri::command]
pub async fn translate(app: tauri::AppHandle, text: String) -> AppResult<TranslationResponse> {
    // Load active provider
    let store = app
        .store("providers.json")
        .map_err(|e| AppError::StoreError(e.to_string()))?;

    let providers: Vec<Provider> = match store.get("providers") {
        Some(val) => serde_json::from_value(val)
            .map_err(|e| AppError::StoreError(e.to_string()))?,
        None => vec![],
    };

    let provider = providers
        .into_iter()
        .find(|p| p.is_active)
        .ok_or(AppError::NoActiveProvider)?;

    if provider.api_key.is_empty() {
        return Err(AppError::MissingApiKey);
    }

    let is_chinese = detect_chinese(&text);
    let prompt = build_prompt(&text, is_chinese);

    // Build OpenAI-compatible request
    let request_body = serde_json::json!({
        "model": provider.model,
        "messages": [
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.3
    });

    let client = reqwest::Client::new();
    let response = client
        .post(format!("{}/chat/completions", provider.base_url))
        .header("Authorization", format!("Bearer {}", provider.api_key))
        .header("Content-Type", "application/json")
        .json(&request_body)
        .send()
        .await
        .map_err(|e| AppError::RequestFailed(e.to_string()))?;

    if !response.status().is_success() {
        let status = response.status();
        let body = response.text().await.unwrap_or_default();
        return Err(AppError::RequestFailed(format!("{}: {}", status, body)));
    }

    let json: serde_json::Value = response
        .json()
        .await
        .map_err(|e| AppError::RequestFailed(e.to_string()))?;

    let content = json["choices"][0]["message"]["content"]
        .as_str()
        .unwrap_or("")
        .to_string();

    Ok(parse_response(&content))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_detect_chinese() {
        assert!(detect_chinese("你好世界"));
        assert!(detect_chinese("Hello 你好"));
    }

    #[test]
    fn test_detect_non_chinese() {
        assert!(!detect_chinese("Hello world"));
        assert!(!detect_chinese(""));
        assert!(!detect_chinese("123 abc!@#"));
    }

    #[test]
    fn test_parse_valid_json_response() {
        let raw = r#"{"translation": "Hello", "vocabulary": []}"#;
        let result = parse_response(raw);
        assert_eq!(result.translation, "Hello");
        assert!(result.vocabulary.is_empty());
    }

    #[test]
    fn test_parse_invalid_json_fallback() {
        let raw = "This is not JSON at all";
        let result = parse_response(raw);
        assert_eq!(result.translation, "This is not JSON at all");
        assert!(result.vocabulary.is_empty());
    }

    #[test]
    fn test_strip_markdown_fence() {
        let raw = "```json\n{\"translation\": \"hi\", \"vocabulary\": []}\n```";
        let stripped = strip_markdown_fence(raw);
        assert_eq!(stripped, r#"{"translation": "hi", "vocabulary": []}"#);
    }

    #[test]
    fn test_strip_markdown_fence_no_fence() {
        let raw = r#"{"translation": "hi", "vocabulary": []}"#;
        let stripped = strip_markdown_fence(raw);
        assert_eq!(stripped, raw);
    }

    #[test]
    fn test_build_prompt_chinese_input() {
        let prompt = build_prompt("你好", true);
        assert!(prompt.contains("translate to English"));
    }

    #[test]
    fn test_build_prompt_english_input() {
        let prompt = build_prompt("Hello", false);
        assert!(prompt.contains("translate to Chinese"));
    }
}
