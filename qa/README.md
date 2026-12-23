# 洛琪希桌宠 4.0 的 Windows 回归检查

从项目根目录执行。测试程序只启动项目本身，使用独立的 `tmp/mini/run-时间戳` 设置目录。检查结束后在该目录的 `log.txt` 中查看结果，附带关键帧截图。测试不要同时运行，以免另一个窗口抢走指针焦点。

## 自动检查

```powershell
pnpm test
node node_modules/electron/cli.js qa/voice.cjs
node node_modules/electron/cli.js qa/windows.cjs
node node_modules/electron/cli.js qa/windows.cjs --force-device-scale-factor=1.25
```

在 Windows 系统本身使用 125% 缩放的显示器上，直接运行 `qa/voice.cjs` 和 `qa/windows.cjs` 检查真实显示配置。最后一条命令强制 Electron 以 1.25 倍渲染，便于在其他缩放下补充验证。报告结果时注明实际缩放与强制缩放。

- `qa/voice.cjs` 使用独立的 `tmp/mini/voice-时间戳` 配置，静音检测每条 WAV 的时长、实际播放进度、中文气泡、音量持久化、隐藏停音与托盘恢复。它向应用自身的托盘和菜单发送事件，并验证原生可见性和截图中的非透明像素。检查三处贴边的中文气泡与实际播放文件是否匹配，贴底时模拟悬停并在说话期间点击，检查字幕跟随、消失及隐藏恢复。
- `qa/windows.cjs` 后可加 `--mute-audio` 静音测试，避免测试操作连续发声。
- `--quick` 仅检查换装和左右散步。
- `--interactions` 检查点击分区、长按、水弹、雷雨、散步中断、靠边释放、拖动取消返回、三处菜单贴边、悬停打断休息和禁用边缘交互。
- `--edges` 检查全部四档尺寸，每档在捕获指针后模拟 120 次带小数坐标的移动。比较原生窗口、内容区、网页视口和人物矩形，断言拖动未触发网页尺寸变化。然后逐一检查左、右、下沿的进出、招手或竖指、休息、点击返回和直接拖出。采样期间监测遮盖图、错误站姿和拖拽图、原生裁剪范围与 4 秒返回计时。
- 不带上述参数执行整套自动检查。测试程序在自己的 Electron 窗口中注入事件，不移动系统光标。
- 新绘图集编译后可执行 `node art/mini/audit.cjs`。它需要和编译器相同的 Sharp 依赖，会解码每一帧，检查全部贴边动作的透明范围及首尾像素。

## 原生点透检查

```powershell
node node_modules/electron/cli.js qa/windows.cjs --targets
```

程序会在桌宠下方显示独立测试面板。依次点击蓝色的 1 和 2，确认两个位置均变绿。第一个点位于人物上方，第二个位于靠桌面内侧的留白处。面板会自动切到下一个边缘和尺寸。四档尺寸各有三处边缘，共 24 次点击。只有下层窗口收到系统输入且桌宠仍在贴边状态时，当前检查才算完成。

## 便携版

```powershell
$outputDir = Join-Path $HOME "Downloads/RoxyDesktopPet-4.0"
pnpm build --publish never "--config.directories.output=$outputDir"
node qa/package.cjs "$outputDir"
```

校验脚本会逐一核对 ASAR 里的运行文件和两份许可，检查 README 的 EXE 与校验文件链接是否指向当前版本，然后在便携版旁写入 `SHA256SUMS.txt`。

从输出目录直接运行 `RoxyDesktopPet-4.0-x64.exe`，检查实际窗口显示、换装、贴边和退出。开发程序和便携版本可通过各自的 `--user-data-dir` 参数使用独立的临时配置。

还要选择「暂时隐藏」，再次打开同一个便携 EXE，等第二个进程退出。唤回后让洛琪希贴底，悬停到出现字幕，在她说话时单击。确认字幕跟随退出动画，稍后自动消失。单靠托盘恢复或启动解包目录中的程序无法覆盖这个问题。

当前锁定的 electron-builder 26.15.3 使用 `portable.unpackDirName: true` 时，会为每次启动选用独立的 NSIS 临时目录。默认的同一构建共用目录会导致第二个进程退出时清理掉第一个进程后续创建字幕窗口所需的资源。升级打包工具后应重新验证上述步骤。

## 发布检查

1. 将对应版本的 EXE 和同次构建生成的 `SHA256SUMS.txt` 一起上传到 GitHub Releases，标签用 `v` 加上 `package.json` 中的完整版本号。新版 EXE 和解包目录保存在仓库之外。发布前用 `git diff --cached --name-only` 确认暂存区没有 EXE 或其他本地构建产物。
2. 从 README 的下载链接获取这两个文件，确认无需登录即可下载。用 `Get-FileHash .\RoxyDesktopPet-4.0-x64.exe -Algorithm SHA256` 核对校验值。每次重新打包后都应重新计算。
3. 核对 GitHub 首页显示的版本、预览图、旧版入口和许可证链接。
