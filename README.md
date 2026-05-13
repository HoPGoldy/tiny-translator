# Tiny Translator

一款基于 AI 的桌面悬浮翻译工具，支持中英双向自动翻译，常驻桌面最前端。

## 技术栈

- **Tauri v2** — 桌面框架（Rust 后端）
- **React 18 + TypeScript + Vite** — 前端
- **Tailwind CSS v4** — 样式
- **tauri-plugin-store** — Provider 配置持久化
- **tauri-plugin-sql + SQLite** — 翻译历史持久化
- **OpenAI-compatible API** — 翻译引擎（支持任意兼容 OpenAI 格式的服务商）

---

## 环境要求

| 工具    | 版本要求                                         |
| ------- | ------------------------------------------------ |
| Node.js | ≥ 18                                             |
| Rust    | ≥ 1.75（通过 [rustup](https://rustup.rs/) 安装） |
| macOS   | 13 Ventura 及以上（需要透明窗口支持）            |

> 首次安装 Rust 后需重启终端，或执行 `source "$HOME/.cargo/env"`。

---

## 安装依赖

```bash
# 安装前端依赖
npm install

# Rust 依赖会在首次构建时自动下载
```

---

## 启动开发模式

```bash
npm run tauri dev
```

首次运行会编译 Rust 后端，约需 2–5 分钟。后续热重载。

> **注意**：如果你在中国大陆，建议先设置代理环境变量：
>
> ```bash
> export https_proxy=http://127.0.0.1:7897
> export http_proxy=http://127.0.0.1:7897
> export all_proxy=socks5://127.0.0.1:7897
> ```

> **关闭应用**：在终端按 `Ctrl+C` 终止 `npm run tauri dev` 进程。如果桌面上出现多个窗口（开发时热重载可能导致），执行以下命令强制清理：
>
> ```bash
> pkill -9 -f tiny-translator; lsof -ti:1420 | xargs kill -9 2>/dev/null
> ```

---

## 运行测试

```bash
# 运行全部前端单元测试（30 个，一次性）
npm test

# 监听模式（文件变更时自动重跑）
npm run test:watch

# 运行 Rust 单元测试（20 个）
cd src-tauri && cargo test
```

---

## 首次使用配置

1. 启动应用后，点击右上角 **⚙️ 设置** 按钮
2. 点击「新增」，填写 AI Provider 信息：
   - **名称**：自定义，如 `OpenAI`
   - **Base URL**：如 `https://api.openai.com/v1`（或其他兼容服务）
   - **API Key**：你的 API Key
   - **模型**：如 `gpt-4o-mini`
   - 勾选「设为激活」
3. 保存后，回到主窗口即可输入文本翻译

---

## 更新应用图标

1. 准备一张 **1024×1024 px** 的 PNG 图片（建议主体带透明背景），放到项目根目录，命名为 `app-icon.png`
2. 执行以下命令自动生成所有平台所需尺寸：
   ```bash
   npm run tauri icon app-icon.png
   ```
   生成结果会覆盖 `src-tauri/icons/` 下的所有图标文件
3. 生成完毕后 `app-icon.png` 可删除，重新构建即可生效

---

## 构建生产包

```bash
npm run tauri build
```

产物位于 `src-tauri/target/release/bundle/`，macOS 下生成 `.dmg` 和 `.app`。

---

## 项目结构

```
tiny-translator/
├── src/                        # 前端 React 源码
│   ├── components/
│   │   ├── Toolbar/            # 顶栏（拖动区、pin 按钮、设置按钮）
│   │   ├── TranslateBox/       # 输入框 + 翻译结果区
│   │   ├── HistoryPanel/       # 翻译历史列表
│   │   ├── ProviderForm/       # Provider 表单
│   │   └── ProviderList/       # Provider 列表
│   ├── hooks/
│   │   ├── useDebounce.ts      # 防抖 Hook
│   │   └── useTranslation.ts   # 翻译调用 Hook
│   ├── windows/
│   │   ├── Main.tsx            # 主窗口页面
│   │   └── Settings.tsx        # 设置窗口页面
│   └── types/index.ts          # 共享 TypeScript 类型
├── src-tauri/                  # Rust 后端
│   ├── src/
│   │   ├── commands/
│   │   │   ├── translate.rs    # 翻译命令（调用 OpenAI API）
│   │   │   ├── providers.rs    # Provider CRUD
│   │   │   ├── history.rs      # SQLite 迁移 + 纯逻辑辅助函数
│   │   │   └── window.rs       # 窗口控制命令
│   │   ├── models/             # 数据结构定义
│   │   └── lib.rs              # Tauri 入口
│   └── tauri.conf.json         # 窗口配置
└── package.json
```
