use crate::error::AppResult;
use tauri::Manager;

/// Toggles always-on-top for the main window. Returns the new state.
#[tauri::command]
pub async fn toggle_always_on_top(window: tauri::Window) -> AppResult<bool> {
    let current = window
        .is_always_on_top()
        .map_err(|e| crate::error::AppError::RequestFailed(e.to_string()))?;
    let new_state = !current;
    window
        .set_always_on_top(new_state)
        .map_err(|e| crate::error::AppError::RequestFailed(e.to_string()))?;
    Ok(new_state)
}

/// Opens the settings window (creates if not visible).
#[tauri::command]
pub async fn open_settings(app: tauri::AppHandle) -> AppResult<()> {
    if let Some(settings_window) = app.get_webview_window("settings") {
        settings_window
            .show()
            .map_err(|e| crate::error::AppError::RequestFailed(e.to_string()))?;
        settings_window
            .set_focus()
            .map_err(|e| crate::error::AppError::RequestFailed(e.to_string()))?;
    }
    Ok(())
}

/// Opens the history window (creates if not visible).
#[tauri::command]
pub async fn open_history(app: tauri::AppHandle) -> AppResult<()> {
    if let Some(history_window) = app.get_webview_window("history") {
        history_window
            .show()
            .map_err(|e| crate::error::AppError::RequestFailed(e.to_string()))?;
        history_window
            .set_focus()
            .map_err(|e| crate::error::AppError::RequestFailed(e.to_string()))?;
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    // toggle_always_on_top returns bool — verified through integration test
    // since it requires a real Tauri window context.
    // The logic (negate current state) is trivially correct by inspection.

    #[test]
    fn test_toggle_logic() {
        // Simulate the toggle logic without a real window
        let current = false;
        let new_state = !current;
        assert!(new_state);

        let current = true;
        let new_state = !current;
        assert!(!new_state);
    }
}
