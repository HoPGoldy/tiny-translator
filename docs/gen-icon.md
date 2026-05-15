# 图标生成指南

`scripts/gen-icon.ts` 脚本用于为源 SVG 图标添加内边距，并一键生成所有平台所需的应用图标。

## 前提条件

- 已安装项目依赖（`npm install`）

## 使用方法

### 基本用法

使用默认 10% 内边距处理 `app-icon.svg`：

```bash
npm run gen:icon
```

### 自定义边距

通过 `--padding` 参数指定边距比例（0 ~ 0.5 之间的小数）：

```bash
npm run gen:icon -- --padding 0.15   # 15% 内边距
npm run gen:icon -- --padding 0.08   # 8% 内边距
```

### 自定义输入文件

通过 `--input` 参数指定其他 SVG 文件：

```bash
npm run gen:icon -- --input path/to/new-icon.svg
npm run gen:icon -- --input path/to/new-icon.svg --padding 0.12
```

## 更新图标的完整流程

1. 将新的 SVG 图标替换 `app-icon.svg`（根目录）
2. 执行 `npm run gen:icon`
3. 生成的图标自动写入 `src-tauri/icons/`，无需手动操作

## 工作原理

1. 读取源 SVG 的 `viewBox` 属性
2. 按指定比例向四周扩展 viewBox，使图形内容等比缩小并留出边距
3. 将处理后的 SVG 写入系统临时目录（不修改源文件）
4. 调用 `tauri icon` 自动生成所有平台图标（PNG、ico、icns 等）
5. 清理临时文件

## 注意事项

- `app-icon.svg` 始终保持原始状态，是脚本的输入源
- 源 SVG 必须包含 `viewBox` 属性，否则脚本会报错退出
- `--padding` 值需在 `0` 到 `0.5` 之间，超出范围会报错
