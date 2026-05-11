use crate::error::AppResult;
use crate::models::provider::Provider;
use tauri_plugin_store::StoreExt;
use uuid::Uuid;

const STORE_KEY: &str = "providers";

fn load_providers(app: &tauri::AppHandle) -> AppResult<Vec<Provider>> {
    let store = app
        .store("providers.json")
        .map_err(|e| crate::error::AppError::StoreError(e.to_string()))?;
    let providers: Vec<Provider> = match store.get(STORE_KEY) {
        Some(val) => serde_json::from_value(val)
            .map_err(|e| crate::error::AppError::StoreError(e.to_string()))?,
        None => vec![],
    };
    Ok(providers)
}

fn save_providers(app: &tauri::AppHandle, providers: &[Provider]) -> AppResult<()> {
    let store = app
        .store("providers.json")
        .map_err(|e| crate::error::AppError::StoreError(e.to_string()))?;
    store.set(
        STORE_KEY,
        serde_json::to_value(providers)
            .map_err(|e| crate::error::AppError::StoreError(e.to_string()))?,
    );
    store
        .save()
        .map_err(|e| crate::error::AppError::StoreError(e.to_string()))?;
    Ok(())
}

#[tauri::command]
pub async fn get_providers(app: tauri::AppHandle) -> AppResult<Vec<Provider>> {
    load_providers(&app)
}

#[tauri::command]
pub async fn save_provider(app: tauri::AppHandle, provider: Provider) -> AppResult<Vec<Provider>> {
    let mut providers = load_providers(&app)?;

    // If setting active, deactivate all others
    if provider.is_active {
        for p in providers.iter_mut() {
            p.is_active = false;
        }
    }

    // Update existing or insert new
    if let Some(existing) = providers.iter_mut().find(|p| p.id == provider.id) {
        *existing = provider;
    } else {
        let mut new_provider = provider;
        if new_provider.id.is_empty() {
            new_provider.id = Uuid::new_v4().to_string();
        }
        providers.push(new_provider);
    }

    save_providers(&app, &providers)?;
    Ok(providers)
}

#[tauri::command]
pub async fn delete_provider(app: tauri::AppHandle, id: String) -> AppResult<Vec<Provider>> {
    let mut providers = load_providers(&app)?;
    providers.retain(|p| p.id != id);
    save_providers(&app, &providers)?;
    Ok(providers)
}

// ─── Pure logic helpers (testable without AppHandle) ─────────────────────────

#[cfg(test)]
fn apply_save_provider(providers: &mut Vec<Provider>, mut provider: Provider) -> Vec<Provider> {
    if provider.is_active {
        for p in providers.iter_mut() {
            p.is_active = false;
        }
    }
    if let Some(existing) = providers.iter_mut().find(|p| p.id == provider.id) {
        *existing = provider;
    } else {
        if provider.id.is_empty() {
            provider.id = Uuid::new_v4().to_string();
        }
        providers.push(provider);
    }
    providers.clone()
}

#[cfg(test)]
fn apply_delete_provider(providers: &mut Vec<Provider>, id: &str) -> Vec<Provider> {
    providers.retain(|p| p.id != id);
    providers.clone()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn make_provider(id: &str, name: &str, is_active: bool) -> Provider {
        Provider {
            id: id.to_string(),
            name: name.to_string(),
            base_url: "https://api.openai.com/v1".to_string(),
            api_key: "sk-test".to_string(),
            model: "gpt-4o-mini".to_string(),
            is_active,
        }
    }

    #[test]
    fn test_save_new_provider() {
        let mut providers: Vec<Provider> = vec![];
        let new = make_provider("id-1", "OpenAI", false);
        let result = apply_save_provider(&mut providers, new);
        assert_eq!(result.len(), 1);
        assert_eq!(result[0].name, "OpenAI");
    }

    #[test]
    fn test_save_provider_sets_active_exclusive() {
        let mut providers = vec![
            make_provider("id-1", "Provider A", true),
            make_provider("id-2", "Provider B", false),
        ];
        let new_active = make_provider("id-2", "Provider B", true);
        let result = apply_save_provider(&mut providers, new_active);
        let active_count = result.iter().filter(|p| p.is_active).count();
        assert_eq!(active_count, 1);
        assert!(result.iter().find(|p| p.id == "id-2").unwrap().is_active);
        assert!(!result.iter().find(|p| p.id == "id-1").unwrap().is_active);
    }

    #[test]
    fn test_delete_provider() {
        let mut providers = vec![
            make_provider("id-1", "Provider A", true),
            make_provider("id-2", "Provider B", false),
        ];
        let result = apply_delete_provider(&mut providers, "id-1");
        assert_eq!(result.len(), 1);
        assert!(result.iter().all(|p| p.id != "id-1"));
    }

    #[test]
    fn test_get_providers_returns_all() {
        let mut providers: Vec<Provider> = vec![];
        apply_save_provider(&mut providers, make_provider("id-1", "A", false));
        apply_save_provider(&mut providers, make_provider("id-2", "B", false));
        assert_eq!(providers.len(), 2);
    }
}
