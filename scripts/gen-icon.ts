#!/usr/bin/env node
/**
 * gen-icon.ts
 * 读取 app-icon.svg，扩展 viewBox 添加内边距，调用 tauri icon 生成所有平台图标。
 *
 * 用法:
 *   npm run gen:icon
 *   npm run gen:icon -- --padding 0.15
 *   npm run gen:icon -- --input path/to/icon.svg --padding 0.1
 */

import fs from "fs";
import path from "path";
import os from "os";
import { execSync } from "child_process";

// ── 参数解析 ──────────────────────────────────────────────────────────────────

const args = process.argv.slice(2);

function getArg(flag: string, fallback: string): string {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
}

const ROOT = path.resolve(import.meta.dirname, "..");
const inputFile = path.resolve(ROOT, getArg("--input", "app-icon.svg"));
const padding = parseFloat(getArg("--padding", "0.1"));

if (isNaN(padding) || padding < 0 || padding >= 0.5) {
  console.error("❌ --padding 必须是 0 ~ 0.5 之间的小数，例如 0.1 表示 10%");
  process.exit(1);
}

// ── 读取源文件 ─────────────────────────────────────────────────────────────────

if (!fs.existsSync(inputFile)) {
  console.error(`❌ 找不到输入文件: ${inputFile}`);
  process.exit(1);
}

const svgContent = fs.readFileSync(inputFile, "utf-8");

// ── 解析并扩展 viewBox ────────────────────────────────────────────────────────

const viewBoxMatch = svgContent.match(/viewBox="([^"]+)"/);
if (!viewBoxMatch) {
  console.error("❌ SVG 中未找到 viewBox 属性");
  process.exit(1);
}

const [vx, vy, vw, vh] = viewBoxMatch[1].split(/[\s,]+/).map(Number);
if ([vx, vy, vw, vh].some(isNaN)) {
  console.error(`❌ viewBox 解析失败: "${viewBoxMatch[1]}"`);
  process.exit(1);
}

const padX = vw * padding;
const padY = vh * padding;
const newVx = vx - padX;
const newVy = vy - padY;
const newVw = vw + padX * 2;
const newVh = vh + padY * 2;
const newViewBox = `${newVx} ${newVy} ${newVw} ${newVh}`;

const paddedSvg = svgContent.replace(/viewBox="[^"]+"/, `viewBox="${newViewBox}"`);

console.log(`✔ 原始 viewBox : ${viewBoxMatch[1]}`);
console.log(`✔ 新   viewBox : ${newViewBox}  (padding=${padding * 100}%)`);

// ── 写入临时文件 ───────────────────────────────────────────────────────────────

const tmpFile = path.join(os.tmpdir(), "app-icon-padded.svg");
fs.writeFileSync(tmpFile, paddedSvg, "utf-8");
console.log(`✔ 临时文件写入: ${tmpFile}`);

// ── 调用 tauri icon ───────────────────────────────────────────────────────────

const cmd = `npx tauri icon "${tmpFile}"`;
console.log(`\n▶ 执行: ${cmd}\n`);

try {
  execSync(cmd, { cwd: ROOT, stdio: "inherit" });
  console.log("\n✅ 图标生成完成！路径: src-tauri/icons/");
} catch {
  console.error("\n❌ tauri icon 执行失败");
  process.exit(1);
} finally {
  fs.unlinkSync(tmpFile);
}
