# 设计文档：Tiny Translator

## 架构总览

```mermaid
graph TB
    subgraph Tauri App
        subgraph 主窗口 [主窗口 - MainWindow]
            UI_Trans[TranslateBox 组件]
            UI_History[HistoryPanel 组件]
            UI_Toolbar[Toolbar 组件]
        end

        subgraph 设置窗口 [设置窗口 - SettingsWindow]
            UI_Providers[ProviderList 组件]
            UI_ProviderForm[ProviderForm 组件]
        end

        subgraph Rust后端 [Rust 后端]
            CMD_Translate[translate 命令]
            CMD_Providers[get/save/delete_provider 命令]
            CMD_History[get/add/clear_history 命令]
            CMD_Window[toggle_always_on_top 命令]
        end

        subgraph 存储层
            Store[tauri-plugin-store\nProviders JSON]
            SQLite[tauri-plugin-sql\nSQLite DB]
        end
    end

    UI_Trans -->|invoke| CMD_Translate
    UI_History -->|invoke| CMD_History
    UI_Toolbar -->|invoke| CMD_Window
    UI_Providers -->|invoke| CMD_Providers
    CMD_Translate -->|HTTP| ExternalAPI[OpenAI-compatible API]
    CMD_Providers --> Store
    CMD_History --> SQLite
```

## 目录结构

```
tiny-translator/
├── src-tauri/
│   ├── src/
│   │   ├── main.rs              # Tauri app 入口，注册命令和窗口
│   │   ├── lib.rs               # 模块声明
│   │   ├── commands/
│   │   │   ├── mod.rs
│   │   │   ├── translate.rs     # translate 命令 + AI 调用逻辑
│   │   │   ├── providers.rs     # Provider CRUD 命令
│   │   │   ├── history.rs       # 历史记录命令
│   │   │   └── window.rs        # 窗口置顶命令
│   │   ├── models/
│   │   │   ├── mod.rs
│   │   │   ├── provider.rs      # Provider 结构体
│   │   │   ├── translation.rs   # TranslationResponse 结构体
│   │   │   └── history.rs       # HistoryEntry 结构体
│   │   └── error.rs             # 统一错误类型
│   ├── Cargo.toml
│   └── tauri.conf.json
├── src/
│   ├── main.tsx                 # React 入口
│   ├── App.tsx                  # 路由：主窗口 / 设置窗口
│   ├── windows/
│   │   ├── Main.tsx             # 主窗口页面
│   │   └── Settings.tsx         # 设置窗口页面
│   ├── components/
│   │   ├── TranslateBox/
│   │   │   ├── index.tsx
│   │   │   └── TranslateBox.test.tsx
│   │   ├── HistoryPanel/
│   │   │   ├── index.tsx
│   │   │   └── HistoryPanel.test.tsx
│   │   ├── Toolbar/
│   │   │   ├── index.tsx
│   │   │   └── Toolbar.test.tsx
│   │   ├── ProviderList/
│   │   │   ├── index.tsx
│   │   │   └── ProviderList.test.tsx
│   │   └── ProviderForm/
│   │       ├── index.tsx
│   │       └── ProviderForm.test.tsx
│   ├── hooks/
│   │   ├── useDebounce.ts
│   │   ├── useDebounce.test.ts
│   │   ├── useTranslation.ts
│   │   └── useTranslation.test.ts
│   ├── store/
│   │   └── providerStore.ts     # Zustand store for providers
│   └── types/
│       └── index.ts             # 共享类型定义
├── package.json
└── vite.config.ts
```

## 组件设计

### 主窗口布局（480×580px）

```
┌─────────────────────────────────────┐
│ [≡] Tiny Translator    [📌] [⚙️] │  ← Toolbar
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │ 输入文本...                      │ │  ← 输入框（~120px高）
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ 翻译结果...                      │ │  ← 结果区（~120px高）
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ 历史记录                   [清空]   │
│ ○ Hello world → 你好世界  12:30     │
│ ○ 苹果 → Apple              12:28   │
│ ...                                 │  ← HistoryPanel（滚动）
└─────────────────────────────────────┘
```

### Toolbar 组件

| 元素        | 功能                                 |
| ----------- | ------------------------------------ |
| 应用名称    | 拖拽区域（-webkit-app-region: drag） |
| 📌 置顶按钮 | 切换 always_on_top，状态高亮显示     |
| ⚙️ 设置按钮 | 打开设置窗口                         |

### TranslateBox 组件

- `textarea` 输入，监听 `onChange`
- `useDebounce(value, 500)` → 触发 `useTranslation`
- 输入为空时清空结果
- 加载中：显示 spinner

### HistoryPanel 组件

- 展示最近 50 条，倒序
- 点击条目：填入输入框
- 清空按钮：`window.confirm` 二次确认

## Rust 命令 API

### `translate`

```rust
// 入参
struct TranslateRequest {
    text: String,
}

// 出参
struct TranslationResponse {
    translation: String,
    vocabulary: Vec<VocabItem>,  // 预留，暂时为空
}

// 错误降级：AI 返回非 JSON 时，返回 TranslationResponse { translation: raw_text, vocabulary: [] }
```

**Prompt 模板：**

```
You are a professional translator. Translate the following text.
- If the input contains Chinese characters, translate to English.
- If the input is non-Chinese, translate to Chinese.
- Strictly follow Markdown format in the translation.
- Return ONLY valid JSON in this format (no markdown code blocks):
{"translation": "...", "vocabulary": []}
```

### `get_providers` / `save_provider` / `delete_provider`

```rust
struct Provider {
    id: String,     // UUID
    name: String,
    base_url: String,
    api_key: String,
    model: String,
    is_active: bool,
}
```

- `save_provider`：新增或更新（按 id 判断）；若 `is_active=true`，先将其他 provider 设为 false
- `delete_provider`：删除时若删除的是 active provider，不自动激活其他

### `get_history` / `add_history` / `clear_history`

```rust
struct HistoryEntry {
    id: i64,
    source: String,
    translation: String,
    created_at: String,  // ISO 8601
}
```

### `toggle_always_on_top`

```rust
// 切换当前窗口置顶状态，返回当前状态 bool
```

## 数据模型

```mermaid
erDiagram
    HISTORY {
        integer id PK
        text source
        text translation
        text created_at
    }
```

Providers 存储在 `tauri-plugin-store` 的 `providers.json`（非 SQLite），结构：

```json
{
  "providers": [
    {
      "id": "uuid",
      "name": "OpenAI",
      "base_url": "https://api.openai.com/v1",
      "api_key": "sk-...",
      "model": "gpt-4o-mini",
      "is_active": true
    }
  ]
}
```

## SQLite Schema

```sql
CREATE TABLE IF NOT EXISTS history (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    source      TEXT NOT NULL,
    translation TEXT NOT NULL,
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
```

## 错误处理

| 场景            | Rust 行为                     | 前端展示                       |
| --------------- | ----------------------------- | ------------------------------ |
| 无激活 Provider | 返回错误 `NoActiveProvider`   | "请先在设置中配置 AI Provider" |
| 网络请求失败    | 返回错误 `RequestFailed(msg)` | "连接失败: {msg}"              |
| AI 返回非 JSON  | 降级返回原始文本              | 正常显示翻译结果               |
| SQLite 写入失败 | 记录日志，不影响翻译流程      | 无感知                         |
| api_key 缺失    | 返回错误 `MissingApiKey`      | "API Key 未配置"               |

## 窗口配置（tauri.conf.json）

```json
{
  "windows": [
    {
      "label": "main",
      "title": "Tiny Translator",
      "width": 480,
      "height": 580,
      "resizable": false,
      "alwaysOnTop": true,
      "decorations": false,
      "transparent": true
    },
    {
      "label": "settings",
      "title": "Settings",
      "width": 600,
      "height": 500,
      "resizable": true,
      "visible": false
    }
  ]
}
```

## 技术选型

| 层                  | 选型                            | 理由                    |
| ------------------- | ------------------------------- | ----------------------- |
| 桌面框架            | Tauri v2                        | 轻量、Rust 原生、跨平台 |
| 前端框架            | React 18 + TypeScript           | 生态成熟                |
| 构建工具            | Vite                            | 快速热更新              |
| 状态管理            | Zustand                         | 轻量，无 boilerplate    |
| 前端测试            | Vitest + @testing-library/react | Vite 原生集成           |
| HTTP 客户端（Rust） | reqwest                         | Tauri 生态标准          |
| 持久化（配置）      | tauri-plugin-store              | 简单 JSON 存储          |
| 持久化（历史）      | tauri-plugin-sql + SQLite       | 结构化查询，可扩展      |
| Rust 测试           | 内置 `#[cfg(test)]`             | 无需额外依赖            |
