use serde::Serialize;

#[derive(Debug, thiserror::Error)]
pub enum AppError {
    #[error("No active provider configured")]
    NoActiveProvider,

    #[error("Missing API key for provider")]
    MissingApiKey,

    #[error("Request failed: {0}")]
    RequestFailed(String),

    #[error("Database error: {0}")]
    #[allow(dead_code)]
    DbError(String),

    #[error("Store error: {0}")]
    StoreError(String),
}

// Tauri requires commands to return serializable errors
impl Serialize for AppError {
    fn serialize<S>(&self, serializer: S) -> Result<S::Ok, S::Error>
    where
        S: serde::Serializer,
    {
        serializer.serialize_str(&self.to_string())
    }
}

pub type AppResult<T> = Result<T, AppError>;
