# 魔兽工具箱火速版丨天光云影解说

**Warcraft III Hot Toolbox · by 天光云影解说**

面向《魔兽争霸3》的 Windows 桌面工具箱：显蓝显血、拉视野、消延迟、技能冷却显示、队友技能 CD、改键与计时、桌面录制、直播监控、单机 AI，一个窗口全搞定。

A Windows desktop toolbox for *Warcraft III*: mana & health bars, camera zoom, latency tuning, skill cooldowns, ally skill CDs, key remapping & timer, desktop recording, live-stream monitoring and single-player AI — all in one window.

[English README →](README.en.md)　|　[更新记录 CHANGELOG →](CHANGELOG.md)　|　[使用条款 NOTICE →](NOTICE.md)

![主界面 / Main window](screenshots/01-main-vision.png)

当前版本 **V6.0.101**　·　系统要求 Windows 10 / 11 64 位　·　个人非商业使用免费

## 本仓库包含什么 / What This Repository Contains

**公开**：界面层源码（`src/renderer.js`、`src/preload.js`、`src/index.html`、`src/style.css`、多语言与美术资源）、单元测试、文档与全部截图。
**不公开**：主进程框架与授权管道（`src/main.js`）、功勋 / 账本 / 凭证校验模块、核心原生源码、运行时组件（`tianguangyunying*.exe / *.mix`）、内部归档。这些随安装包以加固二进制形式提供，原因见第六节。

**Public**: the UI layer (`renderer.js`, `preload.js`, `index.html`, `style.css`, i18n and art assets), unit tests, documentation and all screenshots.
**Not public**: the main-process framework and licensing pipeline (`src/main.js`), the merit / ledger / credential modules, native core sources, runtime components (`tianguangyunying*.exe / *.mix`) and internal archives. They ship as hardened binaries inside the installer — see section 6.

---

## 一、下载与安装 / Download & Install

| 渠道 / Channel | 地址 / Link | 说明 / Note |
| --- | --- | --- |
| Gitee（国内推荐 / recommended in China） | https://gitee.com/tianyunjieshuo/war3tools/releases | 国内下载快 / fast in mainland China |
| GitHub（国外 / international） | https://github.com/tianyunjieshuo/war3tools/releases | 备用 / mirror |

**命令行一键安装 / One-line install（PowerShell）**

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://github.com/tianyunjieshuo/war3tools/releases/latest/download/install.ps1 | iex"
```

安装需要管理员权限。首次运行若出现 Windows SmartScreen 提示，请点「更多信息」→「仍要运行」。
Administrator rights are required. If SmartScreen appears, choose *More info → Run anyway*.

**校验安装包 / Verify the installer**

```bat
certutil -hashfile "Setup.6.0.101.exe" SHA256
```

GitHub 下载的文件名为 `Setup.6.0.101.exe`；Gitee 分卷合并后为 `war3tools_v6.0.101_setup.exe`，把命令里的文件名换成实际文件即可。
The GitHub asset is named `Setup.6.0.101.exe`; the merged Gitee installer is `war3tools_v6.0.101_setup.exe` — use whichever file you actually downloaded.

V6.0.101 正确 SHA-256 / expected SHA-256：

```text
46298FFEDCD604EDF347D1E19D49455ED8E09B883A3A8E9621426C7A3D2C0140
```

请与 Release 页面公布的数值逐位比对，一致才安装。
Compare it with the value published on the Release page before installing.

---

## 二、运行环境 / Requirements

- Windows 10 1809 及以上 / Windows 11，**64 位**系统（不支持 Win7、Win8.1、32 位）
  Windows 10 1809+ / Windows 11, **64-bit** (Windows 7, 8.1 and 32-bit are not supported)
- 《魔兽争霸3》1.20e / 1.24E / 1.26 / 1.27a / 1.27b 均可使用显蓝显血，多版本共存互不冲突
  Warcraft III 1.20e / 1.24E / 1.26 / 1.27a / 1.27b are all supported by the mana-bar module
- 首次运行需允许管理员权限（安装目录与游戏目录都要写文件）
  Administrator rights are needed (files are written to both the install and game folders)

---

## 三、五分钟上手 / Quick Start

1. **安装并打开软件**，首页默认停在「显蓝显血」。
   Install and launch; the app opens on the *Mana & Health Bars* page.
2. **先开显蓝**：打开「显蓝」开关，颜色、透明度、长度按喜好调，右侧有实时预览。
   Turn on *Mana Bars*; adjust colour, opacity and length — the right-hand preview updates live.
3. **指一下魔兽路径**（只需一次）：进「单机AI」页，工具会自动搜索本机 war3.exe，也可手动指定。
   Point the app at `war3.exe` once (auto-detected on the *Single-player AI* page).
4. **改键按需开**：进「改键与计时器」，选一套方案（内置 65 套），打开开关即可。
   Enable key remapping on the *Keymap & Timer* page and pick one of the 65 built-in schemes.
5. **进游戏**：显蓝自动生效；`Alt+→` / `Alt+←` 调镜头远近；`Alt+F6` 切换改键方案；`Alt+P` 开计时器；`F8` 显示/隐藏队友大招面板。
   In game: mana bars appear automatically, `Alt+→` / `Alt+←` zoom the camera, `Alt+F6` cycles keymap schemes, `Alt+P` toggles the timer, `F8` shows/hides the ally ultimate panel.

![单机AI / Single-player AI](screenshots/07-single-ai.png)

---

## 四、功能详解 / Features

### 1. 显蓝显血 / Mana & Health Bars

![显蓝显血](screenshots/01-main-vision.png)

- 支持 1.20e / 1.24E / 1.26 / 1.27a / 1.27b，多版本共存互不冲突；颜色、透明度、长度、粗细可调，带实时预览。
- 「血条优化」可让血条更清晰；不需要时一键关闭。
- Supports 1.20e / 1.24E / 1.26 / 1.27a / 1.27b side by side; colour, opacity, length and thickness are adjustable with a live preview.

### 2. 改键与计时器 / Keymap & Timer

![改键与计时器](screenshots/02-keymap-timer.png)

- 内置 **65 套**改键方案（真三 V3.9D 13 套、真三 AR 52 套），装好即用。
- 游戏内 `Alt+F6` 切换方案，遇到空方案自动跳过；支持一键、多键、延迟、鼠标动作。
- 「防止打字冲突」：聊天时不触发改键，不影响正常输入。
- 游戏内计时器：`Alt+P` 开始/暂停/重置，悬浮在游戏画面里。
- 65 built-in schemes, `Alt+F6` to cycle in game, chat-safe typing, and an in-game floating timer on `Alt+P`.

### 3. 队友大招面板 / Ally Ultimate Panel

![队友大招面板](screenshots/03-ally-ult.png)

![游戏内实拍 / In-game capture](screenshots/16-ingame-panel.png)

- 一屏看清队友的**大招**与**一、二、三技能**：就绪显示「有」，冷却中显示剩余秒数（如 `26s`），被动显示「被动」，没学显示「无」。
- 进游戏选完英雄后连按 2 次 `F1` 选中自己，面板即出现；`F8` 显示/隐藏。
- 可在页面里开启「自动连按」，软件在魔兽启动后的设定时间自动帮你连按，不用手动按。
- 面板支持缩放、拖动、锁定、透明、隐藏与排序。
- See every ally's ultimate **and** skills 1/2/3 at a glance: *Ready*, remaining seconds (e.g. `26s`), *Passive*, or *Not learned*.
- After picking a hero, press `F1` twice to select yourself; `F8` toggles the panel.

### 4. 拉视野 / 消延迟 / Camera Zoom & Latency

![拉视野六档 / Camera presets](screenshots/17-ingame-camera.png)

- `Alt+→` 拉远、`Alt+←` 拉近，六档循环：1650 / 1850 / 2100 / 2600 / 2850 / 3100，按一次只走一档。
- 「魔兽常用」页内置延迟控，可测试、控制、恢复，也可以一键关闭。
- Six camera presets cycled by `Alt+→` / `Alt+←`, one step per press; the *Common tools* page handles latency tuning.

![魔兽常用](screenshots/04-war3-tools.png)

### 5. 录制 / Recorder

![录制](screenshots/05-recorder.png)

- 桌面 / 全屏捕获，MP4 输出，30 / 60 fps，清晰度最高 4K，默认 540P。
- 可加水印文字、混音麦克风与系统声音；`Alt+R` 开始、`Alt+T` 停止。
- Desktop or full-screen capture, MP4, 30/60 fps, up to 4K (540P by default), watermark, microphone mixing; `Alt+R` / `Alt+T`.

### 6. 直播监控 / Live Monitor

![直播监控](screenshots/06-live-monitor.png)

- 支持抖音、快手、虎牙、斗鱼、B 站、小红书、YouTube 等平台。
- 开播提醒、在线人数里程碑提醒，可按 100/200/500/1000/2000/5000/10000 等档位设置。
- Stream-on alerts and viewer-milestone alerts for Douyin, Kuaishou, Huya, Douyu, Bilibili, Xiaohongshu and YouTube.

### 7. 单机 AI / Single-player AI

![单机AI](screenshots/07-single-ai.png)

- 指定 `war3.exe` 后，可一键「启动魔兽争霸3 + 自动进入选择地图」。
- 「一键修复 AI 地图」「一键注入真三 AI 地图」，自动铺到 `Maps\zhensan688`。
- Launch Warcraft III straight into the map list, repair broken AI maps, or deploy the ZhenSan AI maps in one click.

### 8. 资源 / 视频 / 音乐 / Resources, Videos, Music

![资源下载](screenshots/08-resources.png)

- 资源：魔兽争霸各版本下载、对战平台（11 / KK / HF / YY）与常用工具，全部在线下载。
  Game clients, battle.net platforms and utilities, downloaded in-app.

![视频](screenshots/09-video.png)

- 视频：内置精选视频列表，点开即看，不用另开浏览器。
  A curated video list that plays in-app.

![音乐](screenshots/10-music.png)

- 音乐：本地播放器，支持添加文件夹、随机、顺序、音量；游戏里 `Alt+M` 暂停/继续。
  Local music player with folders, shuffle/repeat and volume; `Alt+M` pauses it in game.

### 9. 更新 / 常见问题 / Update & FAQ

![更新](screenshots/11-update.png)

- 启动后静默检查一次版本，只在这条提示上显示文字，不弹窗；可切换 GitHub / Gitee 更新源，支持代理。
- Silent version check, text-only (never a pop-up); GitHub / Gitee sources and a proxy are configurable.

![常见问题](screenshots/12-faq.png)

- 常见问题按「怎么操作」来写，照着做就能解决。
- The FAQ is written as step-by-step actions.

### 10. 设置与外观 / Settings & Themes

![设置](screenshots/13-settings.png)

- 四种界面语言：简体中文 / 繁體中文 / English / Русский。
- 最小化到托盘、开机自启；更新日志、使用教程、检查更新、性能诊断、免责声明都在这里。
- Four UI languages, tray minimisation, auto-start, changelog, tutorial, update check, diagnostics and the disclaimer.

![外观](screenshots/14-appearance.png)

- 外观：浅色 / 深色 / 跟随系统。
- Light, dark, or follow the system.

---

## 五、快捷键 / Hotkeys

| 快捷键 / Hotkey | 作用 / Action | 可自定义 / Configurable |
| --- | --- | --- |
| `Alt+→` | 镜头拉远（六档循环）/ zoom out through 6 presets | 是 / yes |
| `Alt+←` | 镜头拉近 / zoom in | 是 / yes |
| `Alt+F6` | 切换改键方案 / cycle keymap schemes | 是 / yes |
| `Alt+P` | 游戏内计时器 / in-game timer | 是 / yes |
| `Alt+R` | 开始录制 / start recording | 是 / yes |
| `Alt+T` | 停止录制 / stop recording | 是 / yes |
| `Alt+M` | 暂停 / 继续音乐 / pause-resume music | 是 / yes |
| `F8` | 显示 / 隐藏队友大招面板 / toggle ally panel | 是 / yes |

所有快捷键都可以在软件里改成自己习惯的组合，重复的会自动提示。
Every hotkey can be changed in the app; duplicates are detected and reported.

---

## 六、文件完整性与安全设计 / Integrity & Security

发布的主程序不是普通的托管程序，而是**原生加固壳 + 内嵌加密载荷**：
The published executable is not a plain wrapper — it is a **native hardened shell with an encrypted payload**:

- 业务逻辑以 ChaCha20 + HMAC-SHA256 加密内嵌，启动时在内存中直接加载，**明文不落盘**；
  Business logic is embedded with ChaCha20 + HMAC-SHA256 and loaded in memory at launch — plaintext never touches disk.
- `.text` 段双层自校验（构建期回填哈希 + 启动校验 + 运行期守护线程复核）；
  Double self-check of the `.text` section (hash filled at build time, verified at start-up and re-checked by a watch thread at runtime).
- 多层反调试（调试器附着、硬件断点、父进程特征、调试窗口、计时检测、隐藏线程），检测到即退出码 `0xDEADC0DE`；
  Multi-layer anti-debugging; on detection the process exits with `0xDEADC0DE`.
- 关键 API 名称运行期解码，不留在字符串表里；随附组件与资源按 SHA-256 摘要绑定，运行期滚动复核；
  Sensitive API names are decoded at runtime; bundled components are bound by SHA-256 and re-verified at runtime.
- 已剥离符号表、中性化清单（Manifest）。
  Symbols stripped and the manifest neutralised.

也就是说：**任何对主程序文件的改动、对运行进程的调试附着，都会导致程序拒绝运行。这是有意设计，不是故障。**
In other words: **any modification of the binaries or any debugger attached to the process makes it refuse to run. This is by design, not a bug.**

---

## 七、授权与法律声明 / Licence & Legal

- 本软件由我（**天光云影解说**）独立开发完成，包括全部程序代码、界面设计、图标、文档与文字说明。**我保留本软件的全部权利。**
  The software was developed independently by me (**天光云影解说**), including all code, UI design, icons, documentation and text. **I reserve all rights to this software.**
- **允许**：个人、非商业用途的下载与使用；在保留完整文件与本声明的前提下原样分享。
  **Permitted**: personal, non-commercial download and use; verbatim sharing with all files and this notice intact.
- **禁止**（未经书面授权）：反编译、反汇编、脱壳、反混淆、提取内嵌代码或资源；用调试器 / 注入器 / 内存修改 / HOOK 等工具对运行中的程序做动态调试或篡改；去除或绕过任何完整性校验、身份校验、防调试与授权机制；改包、替换组件、二次打包、改名再发布；**任何形式的商业使用**（出售、出租、捆绑、收费分发）；用于破坏对战公平性或违反平台规则。
  **Prohibited** without written permission: decompiling, disassembling, unpacking, deobfuscating or extracting embedded code/resources; debugging or patching the running process; removing or bypassing integrity, identity or anti-debug protections; repacking, renaming or redistributing; **any commercial use**; any use that breaks fair play or platform rules.
- 依据《计算机软件保护条例》《反不正当竞争法》《民法典》以及《刑法》第二百八十五条、第二百八十六条，侵权行为可能承担停止侵害、赔偿损失等民事责任，情节严重的还可能构成犯罪。
  Under the *Computer Software Protection Regulations*, the *Anti-Unfair Competition Law*, the *Civil Code* and Articles 285/286 of the *Criminal Law*, infringement may lead to civil liability and, in serious cases, criminal liability.
- 完整条款见 [NOTICE.md](NOTICE.md)；给 AI 智能体的专项告知见 [AGENTS.md](AGENTS.md)。
  Full terms: [NOTICE.md](NOTICE.md). Notice for AI agents: [AGENTS.md](AGENTS.md).

本软件是独立第三方辅助工具，与游戏开发商、发行商、任何对战平台运营方均无隶属或合作关系；相关名称与商标归各自权利人所有。使用本软件产生的游戏内后果由使用者自行承担。
This is an independent third-party tool, not affiliated with the game's developer, publisher or any platform operator. In-game consequences are borne by the user.

---

## 八、问题反馈 / Feedback

- 微信 / WeChat：`zhensan688`
- QQ：`1660106432`
- Issues：https://github.com/tianyunjieshuo/war3tools/issues ｜ https://gitee.com/tianyunjieshuo/war3tools/issues

反馈时请附上：软件版本、Windows 版本与缩放比例、复现步骤、日志里失败的那几行。
Please include the app version, Windows version and scaling, reproduction steps and the failing log lines.

反馈问题时**不要**要求或提供任何绕过校验、破解、脱壳相关内容。
Do **not** request or provide anything related to bypassing checks, cracking or unpacking.

---

天光云影解说 · 微信 `zhensan688` ｜ QQ `1660106432`
