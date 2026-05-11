# 任务列表：Tiny Translator（TDD 驱动）

> TDD 原则：每个功能模块先写测试（RED），再实现（GREEN），再重构（REFACTOR）

## 进度总览

- 阶段一：项目脚手架 (T-001 ~ T-006)
- 阶段二：Rust 后端（TDD）(T-010 ~ T-030)
- 阶段三：前端（TDD）(T-040 ~ T-060)
- 阶段四：集成 & 调试 (T-070 ~ T-075)
- 阶段五：构建 & 验收 (T-080 ~ T-083)

---

## 阶段一：项目脚手架

### T-001 · 初始化 Tauri + React 项目

- **状态**: ⏳ Pending
- **复杂度**: Low
- **文件**: `package.json`, `src-tauri/Cargo.toml`, `vite.config.ts`
- **步骤**:
  ```bash
  npm create tauri-app@latest . -- --template react-ts --manager npm
  ```
- **验证**: `npm run tauri dev` 能启动默认窗口

---

### T-002 · 安装前端依赖

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-001
- **步骤**:
  ```bash
  npm install zustand
  npm install -D vitest @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom
  ```
- **文件**: `package.json`, `vite.config.ts`（添加 vitest 配置）

---

### T-003 · 安装 Tauri 插件（Rust）

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-001
- **步骤**: 在 `Cargo.toml` 添加：
  - `tauri-plugin-store`
  - `tauri-plugin-sql` (features = ["sqlite"])
  - `reqwest` (features = ["json"])
  - `serde`, `serde_json`
  - `uuid` (features = ["v4"])
  - `tokio`
- **文件**: `src-tauri/Cargo.toml`

---

### T-004 · 配置窗口 & 目录结构

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-001
- **步骤**:
  - 修改 `tauri.conf.json`：配置 main/settings 两个窗口（参考 design.md 窗口配置）
  - 创建目录：`src-tauri/src/commands/`, `src-tauri/src/models/`
  - 创建目录：`src/windows/`, `src/components/`, `src/hooks/`, `src/store/`, `src/types/`
- **文件**: `tauri.conf.json`

---

### T-005 · 配置 Tauri v2 Capabilities 权限

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-004
- **背景**: Tauri v2 所有插件能力必须在 `capabilities/*.json` 中显式声明，否则 `invoke` 直接报错
- **步骤**:
  - 创建 `src-tauri/capabilities/default.json`
  - 声明权限：`store:default`、`sql:default`、`core:window:allow-set-always-on-top`、`core:webview:allow-create-webview-window`
- **验证**: `cargo build` 无 capability 相关报错
- **文件**: `src-tauri/capabilities/default.json`

---

### T-006 · 配置 CSP 允许出站 HTTPS 请求

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-004
- **背景**: Tauri v2 默认 CSP 限制出站请求，调用 OpenAI-compatible API 需放行
- **步骤**:
  - 在 `tauri.conf.json` 的 `app.security.csp` 中添加：
    ```
    "connect-src 'self' https:"
    ```
  - 确保 `dangerousRemoteDomainIpcAccess` 不被误开启
- **验证**: dev 模式下 fetch 外部 API 无 CSP 报错
- **文件**: `tauri.conf.json`

---

## 阶段二：Rust 后端（TDD）

### T-010 · [TDD-RED] 定义数据模型 & 错误类型

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-003
- **步骤**:
  - 创建 `src-tauri/src/models/provider.rs`：定义 `Provider` 结构体
  - 创建 `src-tauri/src/models/translation.rs`：定义 `TranslationResponse`, `VocabItem`
  - 创建 `src-tauri/src/models/history.rs`：定义 `HistoryEntry`
  - 创建 `src-tauri/src/error.rs`：定义 `AppError` 枚举（`NoActiveProvider`, `RequestFailed`, `MissingApiKey`, `DbError`, `StoreError`）
  - 在每个文件末尾添加 `#[cfg(test)]` 模块，编写**结构体序列化/反序列化测试**（此时测试应能通过）
- **文件**: `src-tauri/src/models/*.rs`, `src-tauri/src/error.rs`

---

### T-011 · [TDD-RED] 编写 Provider 命令测试

- **状态**: ⏳ Pending
- **复杂度**: Medium
- **依赖**: T-010
- **步骤**: 在 `src-tauri/src/commands/providers.rs` 中先写 `#[cfg(test)]` 测试：
  - `test_save_new_provider`：保存一个新 provider，验证列表包含它
  - `test_save_provider_sets_active_exclusive`：设置新 provider 为 active 时，其他 provider 变为 inactive
  - `test_delete_provider`：删除后列表不包含该 id
  - `test_get_providers_returns_all`：返回所有 providers
  - 此时测试**编译失败**（RED 状态 - 命令尚未实现）
- **文件**: `src-tauri/src/commands/providers.rs`

---

### T-012 · [TDD-GREEN] 实现 Provider 命令

- **状态**: ⏳ Pending
- **复杂度**: Medium
- **依赖**: T-011
- **步骤**: 实现 `get_providers`, `save_provider`, `delete_provider` Tauri 命令，使 T-011 的测试全部通过
- **验证**: `cargo test commands::providers` 全绿
- **文件**: `src-tauri/src/commands/providers.rs`

---

### T-013 · [TDD-RED] 编写历史记录命令测试

- **状态**: ⏳ Pending
- **复杂度**: Medium
- **依赖**: T-010
- **步骤**: 在 `src-tauri/src/commands/history.rs` 中先写测试：
  - `test_add_history`：添加一条历史，get 时能查到
  - `test_get_history_returns_latest_50`：超过 50 条时只返回最新 50 条
  - `test_clear_history`：清空后 get 返回空列表
  - 使用 SQLite 内存数据库（`:memory:`）进行隔离测试
  - 此时测试**编译失败**（RED）
- **文件**: `src-tauri/src/commands/history.rs`

---

### T-014 · [TDD-GREEN] 实现历史记录命令

- **状态**: ⏳ Pending
- **复杂度**: Medium
- **依赖**: T-013
- **步骤**:
  - 实现 `add_history`, `get_history`, `clear_history` 命令
  - 在 `main.rs` 中初始化 SQLite，执行建表 SQL
  - 使 T-013 测试全部通过
- **验证**: `cargo test commands::history` 全绿
- **文件**: `src-tauri/src/commands/history.rs`, `src-tauri/src/main.rs`

---

### T-015 · [TDD-RED] 编写翻译核心逻辑测试

- **状态**: ⏳ Pending
- **复杂度**: High
- **依赖**: T-010
- **步骤**: 在 `src-tauri/src/commands/translate.rs` 中先写测试：
  - `test_detect_chinese`：含中文字符 → 返回 true
  - `test_detect_non_chinese`：纯英文 → 返回 false
  - `test_parse_valid_json_response`：合法 JSON → 正确解析 `TranslationResponse`
  - `test_parse_invalid_json_fallback`：非法 JSON → 降级返回原始文本
  - `test_strip_markdown_fence`：输入 ` ```json {"translation":"hi"} ``` ` → 正确提取 JSON
  - `test_build_prompt_chinese_input`：中文输入时 prompt 包含 "translate to English"
  - `test_build_prompt_english_input`：英文输入时 prompt 包含 "translate to Chinese"
  - 此时测试**编译失败**（RED）
- **文件**: `src-tauri/src/commands/translate.rs`

---

### T-016 · [TDD-GREEN] 实现翻译核心逻辑（不含网络）

- **状态**: ⏳ Pending
- **复杂度**: High
- **依赖**: T-015
- **步骤**:
  - 实现 `detect_chinese(text: &str) -> bool`（含中文字符即为 true）
  - 实现 `strip_markdown_fence(raw: &str) -> &str`：去除 ` ```json ... ``` ` 或 ` ``` ... ``` ` 包裹后再解析
  - 实现 `parse_response(raw: &str) -> TranslationResponse`：先 strip fence，再 JSON 解析，失败则降级
  - 实现 `build_prompt(text: &str, is_chinese: bool) -> String`
  - 实现 `translate` Tauri 命令：读取 active provider → 构建 prompt → 调用 OpenAI API → 解析结果
  - 使 T-015 的测试全部通过（T-015 中补加 `test_strip_markdown_fence` 测试）
- **验证**: `cargo test commands::translate` 全绿
- **文件**: `src-tauri/src/commands/translate.rs`

---

### T-017 · [TDD-RED] 编写窗口置顶命令测试

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-010
- **步骤**: 在 `src-tauri/src/commands/window.rs` 中写测试：
  - `test_toggle_returns_bool`：命令返回 bool 类型
  - 注：窗口 API 需 mock（此测试验证逻辑层，不依赖真实窗口）
- **文件**: `src-tauri/src/commands/window.rs`

---

### T-018 · [TDD-GREEN] 实现窗口置顶命令

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-017
- **步骤**: 实现 `toggle_always_on_top` 命令，读/写当前窗口 `set_always_on_top`
- **文件**: `src-tauri/src/commands/window.rs`

---

### T-019 · 注册所有命令到 Tauri

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-012, T-014, T-016, T-018
- **步骤**: 在 `main.rs` 中 `.invoke_handler(tauri::generate_handler![...])` 注册所有命令，注册两个插件（store, sql）
- **验证**: `cargo build` 无报错
- **文件**: `src-tauri/src/main.rs`, `src-tauri/src/lib.rs`

---

### T-020 · Rust 全量测试通过

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-019
- **步骤**: `cargo test` 全部通过，无 warning
- **验证**: 所有测试绿色

---

## 阶段三：前端（TDD）

### T-040 · 配置 Vitest & 测试环境

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-002
- **步骤**:
  - 在 `vite.config.ts` 中添加 vitest 配置（environment: 'jsdom'）
  - 创建 `src/test/setup.ts`（导入 @testing-library/jest-dom）
  - Mock `@tauri-apps/api/core` 的 `invoke` 函数
  - 在 `package.json` 添加 `"test": "vitest"` 脚本
- **验证**: `npm test` 能运行（即使没有测试文件也不报错）
- **文件**: `vite.config.ts`, `src/test/setup.ts`

---

### T-041 · [TDD-RED] 定义共享类型

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-040
- **步骤**: 创建 `src/types/index.ts`，定义：
  - `Provider` 接口
  - `TranslationResponse` 接口
  - `HistoryEntry` 接口
- **文件**: `src/types/index.ts`

---

### T-042 · [TDD-RED] 编写 useDebounce Hook 测试

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-040
- **步骤**: 创建 `src/hooks/useDebounce.test.ts`：
  - `test_debounce_delays_value`：500ms 内值不更新
  - `test_debounce_updates_after_delay`：500ms 后值更新
  - 使用 `vi.useFakeTimers()`
  - 此时测试**失败**（RED）
- **文件**: `src/hooks/useDebounce.test.ts`

---

### T-043 · [TDD-GREEN] 实现 useDebounce

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-042
- **步骤**: 创建 `src/hooks/useDebounce.ts`，实现标准 debounce hook
- **验证**: `npm test useDebounce` 全绿
- **文件**: `src/hooks/useDebounce.ts`

---

### T-044 · [TDD-RED] 编写 useTranslation Hook 测试

- **状态**: ⏳ Pending
- **复杂度**: Medium
- **依赖**: T-041, T-043
- **步骤**: 创建 `src/hooks/useTranslation.test.ts`：
  - `test_empty_input_does_not_invoke`：空输入不调用 invoke
  - `test_non_empty_input_invokes_translate`：非空输入调用 `invoke('translate', ...)`
  - `test_sets_loading_during_request`：请求中 isLoading 为 true
  - `test_sets_result_on_success`：成功后 result 包含 translation
  - `test_sets_error_on_failure`：失败后 error 不为 null
  - Mock `invoke` 返回模拟数据
  - 此时测试**失败**（RED）
- **文件**: `src/hooks/useTranslation.test.ts`

---

### T-045 · [TDD-GREEN] 实现 useTranslation

- **状态**: ⏳ Pending
- **复杂度**: Medium
- **依赖**: T-044
- **步骤**: 创建 `src/hooks/useTranslation.ts`，调用 `invoke('translate')` 并管理 loading/error/result 状态
- **验证**: `npm test useTranslation` 全绿
- **文件**: `src/hooks/useTranslation.ts`

---

### T-046 · [TDD-RED] 编写 TranslateBox 组件测试

- **状态**: ⏳ Pending
- **复杂度**: Medium
- **依赖**: T-041
- **步骤**: 创建 `src/components/TranslateBox/TranslateBox.test.tsx`：
  - `test_renders_input_and_output`：渲染输入框和结果区
  - `test_shows_loading_spinner`：isLoading=true 时显示 spinner
  - `test_shows_translation_result`：result 有值时显示翻译文本
  - `test_shows_error_message`：error 有值时显示错误提示
  - `test_empty_input_clears_result`：清空输入后结果区清空
  - 此时测试**失败**（RED）
- **文件**: `src/components/TranslateBox/TranslateBox.test.tsx`

---

### T-047 · [TDD-GREEN] 实现 TranslateBox 组件

- **状态**: ⏳ Pending
- **复杂度**: Medium
- **依赖**: T-046, T-045, T-043
- **步骤**: 创建 `src/components/TranslateBox/index.tsx`，使用 `useDebounce` + `useTranslation`
- **验证**: `npm test TranslateBox` 全绿
- **文件**: `src/components/TranslateBox/index.tsx`

---

### T-048 · [TDD-RED] 编写 HistoryPanel 组件测试

- **状态**: ⏳ Pending
- **复杂度**: Medium
- **依赖**: T-041
- **步骤**: 创建 `src/components/HistoryPanel/HistoryPanel.test.tsx`：
  - `test_renders_history_list`：展示传入的历史条目
  - `test_click_item_fills_input`：点击条目触发回调，参数为 source 文本
  - `test_clear_button_calls_confirm`：点击清空触发确认对话框
  - `test_empty_state_message`：无历史时显示空状态提示
  - 此时测试**失败**（RED）
- **文件**: `src/components/HistoryPanel/HistoryPanel.test.tsx`

---

### T-049 · [TDD-GREEN] 实现 HistoryPanel 组件

- **状态**: ⏳ Pending
- **复杂度**: Medium
- **依赖**: T-048
- **步骤**: 创建 `src/components/HistoryPanel/index.tsx`
- **验证**: `npm test HistoryPanel` 全绿
- **文件**: `src/components/HistoryPanel/index.tsx`

---

### T-050 · [TDD-RED] 编写 Toolbar 组件测试

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-041
- **步骤**: 创建 `src/components/Toolbar/Toolbar.test.tsx`：
  - `test_shows_active_provider_name`：显示当前激活 provider 名称
  - `test_pin_button_toggles`：点击置顶按钮切换激活状态
  - `test_settings_button_opens_window`：点击设置按钮调用 `invoke('open_settings')`（或通过 Tauri WebviewWindow API）
  - 此时测试**失败**（RED）
- **文件**: `src/components/Toolbar/Toolbar.test.tsx`

---

### T-051 · [TDD-GREEN] 实现 Toolbar 组件

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-050
- **步骤**: 创建 `src/components/Toolbar/index.tsx`
- **验证**: `npm test Toolbar` 全绿
- **文件**: `src/components/Toolbar/index.tsx`

---

### T-052 · [TDD-RED] 编写 ProviderForm 组件测试

- **状态**: ⏳ Pending
- **复杂度**: Medium
- **依赖**: T-041
- **步骤**: 创建 `src/components/ProviderForm/ProviderForm.test.tsx`：
  - `test_renders_all_fields`：渲染 name/base_url/api_key/model 字段
  - `test_submit_calls_save_provider`：提交表单调用 `invoke('save_provider', ...)`
  - `test_validates_required_fields`：空字段提交时显示错误
  - `test_edit_mode_prefills_form`：编辑模式预填充现有值
  - 此时测试**失败**（RED）
- **文件**: `src/components/ProviderForm/ProviderForm.test.tsx`

---

### T-053 · [TDD-GREEN] 实现 ProviderForm 组件

- **状态**: ⏳ Pending
- **复杂度**: Medium
- **依赖**: T-052
- **步骤**: 创建 `src/components/ProviderForm/index.tsx`
- **验证**: `npm test ProviderForm` 全绿
- **文件**: `src/components/ProviderForm/index.tsx`

---

### T-054 · [TDD-RED] 编写 ProviderList 组件测试

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-041
- **步骤**: 创建 `src/components/ProviderList/ProviderList.test.tsx`：
  - `test_renders_provider_list`：展示 providers 列表
  - `test_active_provider_highlighted`：激活 provider 有高亮标识
  - `test_delete_button_calls_delete`：删除按钮调用回调
  - `test_click_provider_opens_form`：点击 provider 打开编辑表单
  - 此时测试**失败**（RED）
- **文件**: `src/components/ProviderList/ProviderList.test.tsx`

---

### T-055 · [TDD-GREEN] 实现 ProviderList 组件

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-054
- **步骤**: 创建 `src/components/ProviderList/index.tsx`
- **验证**: `npm test ProviderList` 全绿
- **文件**: `src/components/ProviderList/index.tsx`

---

### T-056 · 组装主窗口页面

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-047, T-049, T-051
- **步骤**: 创建 `src/windows/Main.tsx`，组合 Toolbar + TranslateBox + HistoryPanel
- **文件**: `src/windows/Main.tsx`

---

### T-057 · 组装设置窗口页面

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-053, T-055
- **步骤**: 创建 `src/windows/Settings.tsx`，组合 ProviderList + ProviderForm
- **文件**: `src/windows/Settings.tsx`

---

### T-058 · 配置 React Router & App 入口

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-056, T-057
- **步骤**: 修改 `src/App.tsx`，根据 URL 路径渲染 Main 或 Settings 窗口（`/` → Main，`/settings` → Settings）
- **文件**: `src/App.tsx`, `src/main.tsx`

---

### T-059 · 前端全量测试通过

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-058
- **步骤**: `npm test -- --run` 全部通过
- **验证**: 所有测试绿色，无 skip

---

## 阶段四：集成 & 调试

### T-070 · 集成调试：翻译主流程

- **状态**: ⏳ Pending
- **复杂度**: Medium
- **依赖**: T-020, T-059
- **步骤**: `npm run tauri dev` 启动，手动测试：
  - 配置一个真实 Provider
  - 输入中文，等待 500ms，验证英文结果
  - 输入英文，等待 500ms，验证中文结果
  - 验证历史记录出现
- **文件**: 无（调试阶段）

---

### T-071 · 集成调试：置顶功能

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-070
- **步骤**: 点击置顶按钮，切换其他窗口，验证小窗悬浮置顶

---

### T-072 · 集成调试：Provider 管理

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-070
- **步骤**: 在设置窗口增删改 provider，切换激活，验证主窗口翻译使用新 provider

---

### T-073 · 集成调试：历史记录

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-070
- **步骤**: 翻译多条，重启应用，验证历史持久化；点击历史条目填入输入框；清空历史

---

### T-074 · 集成调试：错误场景

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-070
- **步骤**:
  - 无 provider 时输入内容，验证错误提示
  - 错误的 api_key，验证错误提示
  - 网络断开，验证错误提示

---

### T-075 · 样式打磨

- **状态**: ⏳ Pending
- **复杂度**: Medium
- **依赖**: T-073
- **步骤**: 调整 CSS：
  - 主窗口圆角、阴影、无边框样式
  - 置顶按钮激活态高亮
  - 历史列表 hover 效果
  - 加载 spinner 动画

---

## 阶段五：构建 & 验收

### T-080 · macOS 构建验证

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-075
- **步骤**: `npm run tauri build`，验证 `.dmg` 可安装运行

---

### T-081 · 验收标准逐项确认

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-080
- **步骤**: 对照 `requirements.md` 中 AC-001 ～ AC-008 逐项验证打勾

---

### T-082 · 归档 spec-flow 文档

- **状态**: ⏳ Pending
- **复杂度**: Low
- **依赖**: T-081
- **步骤**: 将 `.spec-flow/active/tiny-translator/` 移动到 `.spec-flow/archive/`

---

## 任务依赖图

```
T-001 → T-002, T-003, T-004
T-003 → T-010
T-010 → T-011 → T-012
T-010 → T-013 → T-014
T-010 → T-015 → T-016
T-010 → T-017 → T-018
T-012, T-014, T-016, T-018 → T-019 → T-020

T-002 → T-040
T-040 → T-041 → T-042 → T-043 → T-044 → T-045
T-041 → T-046 → T-047
T-041 → T-048 → T-049
T-041 → T-050 → T-051
T-041 → T-052 → T-053
T-041 → T-054 → T-055
T-047, T-049, T-051 → T-056
T-053, T-055 → T-057
T-056, T-057 → T-058 → T-059

T-020, T-059 → T-070 → T-071, T-072, T-073, T-074 → T-075
T-075 → T-080 → T-081 → T-082
```
