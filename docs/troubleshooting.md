# 问题排查记录

## DMG 构建失败（macOS 26 Tahoe beta）

### 症状

运行 `npm run tauri build` 时报错：

```
failed to bundle project error running bundle_dmg.sh: `failed to run .../bundle_dmg.sh`
```

### 根本原因

macOS 26 (Tahoe) beta 更新后，系统撤销了终端进程对 Finder 的 Apple Events 自动化权限。Tauri 在创建 DMG 时需要通过 osascript 控制 Finder 做窗口布局，权限缺失导致脚本以 exit code 64 退出。

失败的具体错误（手动跑脚本可见）：

```
execution error: 未获得授权将Apple事件发送给Finder。 (-1743)
```

该错误会导致临时 DMG 文件（`rw.*.dmg`）残留在 `src-tauri/target/release/bundle/macos/` 目录里，进而在下次构建时被打包进去，产生"设备上无剩余空间"的次生错误。

### 解决方法

在终端执行以下命令，触发 macOS 隐式权限授权：

```bash
osascript -e 'tell application "Finder" to activate'
```

执行后系统会把当前终端进程记录进 TCC 权限数据库，之后 `npm run tauri build` 即可正常运行。

如果残留了临时文件，先清理再构建：

```bash
rm -f src-tauri/target/release/bundle/macos/rw.*.dmg
npm run tauri build
```

### 背景

- macOS 版本：26.4.1 (Tahoe beta)
- 每次 macOS beta 更新都可能重置该权限，重新执行上述 osascript 命令即可
- 系统设置 → 隐私与安全性 → 自动化 中可查看当前授权状态
