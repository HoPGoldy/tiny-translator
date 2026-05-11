mod commands;
mod error;
mod models;

use commands::{
    providers::{delete_provider, get_providers, save_provider},
    translate::translate,
    window::{open_history, open_settings, toggle_always_on_top},
};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_store::Builder::default().build())
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations("sqlite:tiny-translator.db", commands::history::migrations())
                .build(),
        )
        .invoke_handler(tauri::generate_handler![
            translate,
            get_providers,
            save_provider,
            delete_provider,
            toggle_always_on_top,
            open_settings,
            open_history,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
