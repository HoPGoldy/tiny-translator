use tauri_plugin_sql::{Migration, MigrationKind};

/// SQLite migrations registered at app startup.
pub fn migrations() -> Vec<Migration> {
    vec![Migration {
        version: 1,
        description: "create_history_table",
        sql: "CREATE TABLE IF NOT EXISTS history (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            source      TEXT NOT NULL,
            translation TEXT NOT NULL,
            created_at  TEXT NOT NULL DEFAULT (datetime('now'))
        );",
        kind: MigrationKind::Up,
    }]
}

// Note: add_history / get_history / clear_history are implemented on the
// frontend via @tauri-apps/plugin-sql, which exposes `plugin:sql|execute`
// and `plugin:sql|select` Tauri commands directly. No Rust commands needed.

// ─── Pure logic helpers (unit-testable without DB) ───────────────────────────

use crate::models::history::HistoryEntry;

pub fn apply_add_history(
    history: &mut Vec<HistoryEntry>,
    source: String,
    translation: String,
) {
    let id = history.len() as i64 + 1;
    history.push(HistoryEntry {
        id,
        source,
        translation,
        created_at: "2026-05-11T00:00:00".to_string(),
    });
}

pub fn apply_get_history(history: &[HistoryEntry]) -> Vec<HistoryEntry> {
    let mut sorted = history.to_vec();
    sorted.sort_by(|a, b| b.id.cmp(&a.id));
    sorted.truncate(50);
    sorted
}

pub fn apply_clear_history(history: &mut Vec<HistoryEntry>) {
    history.clear();
}

#[cfg(test)]
mod tests {
    use super::*;

    fn make_entries(n: usize) -> Vec<HistoryEntry> {
        (1..=n)
            .map(|i| HistoryEntry {
                id: i as i64,
                source: format!("src-{}", i),
                translation: format!("trans-{}", i),
                created_at: "2026-05-11T00:00:00".to_string(),
            })
            .collect()
    }

    #[test]
    fn test_add_history() {
        let mut history: Vec<HistoryEntry> = vec![];
        apply_add_history(&mut history, "你好".to_string(), "Hello".to_string());
        assert_eq!(history.len(), 1);
        assert_eq!(history[0].source, "你好");
        assert_eq!(history[0].translation, "Hello");
    }

    #[test]
    fn test_get_history_returns_latest_50() {
        let mut history = make_entries(60);
        apply_add_history(&mut history, "extra".to_string(), "extra".to_string());
        let result = apply_get_history(&history);
        assert_eq!(result.len(), 50);
        assert!(result[0].id > result[1].id);
    }

    #[test]
    fn test_clear_history() {
        let mut history = make_entries(5);
        apply_clear_history(&mut history);
        assert!(history.is_empty());
    }
}
