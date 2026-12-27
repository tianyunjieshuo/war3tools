# Warcraft III Hot Toolbox 丨 魔兽工具箱火速版

**by 天光云影解说 (tianyunjieshuo)**

A Windows desktop toolbox for *Warcraft III*: mana & health bars, camera zoom, latency tuning, skill cooldowns, ally skill CDs, key remapping and an in-game timer, desktop recording, live-stream monitoring and single-player AI — all in one window.

[中文说明 Chinese README →](README.md)　|　[Changelog →](CHANGELOG.md)　|　[Terms of Use →](NOTICE.md)

![Main window](screenshots/01-main-vision.png)

Current version **V6.0.101**　·　Requires Windows 10 / 11 64-bit　·　Free for personal, non-commercial use

## What This Repository Contains

**Public**: the UI layer (`renderer.js`, `preload.js`, `index.html`, `style.css`, i18n and art assets), unit tests, documentation and all screenshots.
**Not public**: the main-process framework and licensing pipeline (`src/main.js`), the merit / ledger / credential modules, native core sources, runtime components (`tianguangyunying*.exe / *.mix`) and internal archives. They ship as hardened binaries inside the installer — see section 6.

---

## 1. Download & Install

| Channel | Link | Note |
| --- | --- | --- |
| Gitee (recommended in mainland China) | https://gitee.com/tianyunjieshuo/war3tools/releases | Fast domestic download |
| GitHub (international) | https://github.com/tianyunjieshuo/war3tools/releases | Mirror |

**One-line install (PowerShell)**

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://github.com/tianyunjieshuo/war3tools/releases/latest/download/install.ps1 | iex"
```

Administrator rights are required. If Windows SmartScreen appears, choose **More info → Run anyway**.

**Verify the installer**

```bat
certutil -hashfile "Setup.6.0.101.exe" SHA256
```

The GitHub asset is named `Setup.6.0.101.exe`; the merged Gitee installer is `war3tools_v6.0.101_setup.exe` — use whichever file you actually downloaded.

Expected SHA-256 for V6.0.101:

```text
46298FFEDCD604EDF347D1E19D49455ED8E09B883A3A8E9621426C7A3D2C0140
```

Compare it character by character with the value published on the Release page before installing.

---

## 2. Requirements

- Windows 10 1809 or newer / Windows 11, **64-bit** (Windows 7, 8.1 and 32-bit are not supported)
- Warcraft III 1.20e / 1.24E / 1.26 / 1.27a / 1.27b are all supported by the mana-bar module, side by side
- Administrator rights on first run (files are written to both the install folder and the game folder)

---

## 3. Quick Start

1. **Install and launch** — the app opens on the *Mana & Health Bars* page.
2. **Turn on mana bars** — pick a colour, opacity and length; the preview on the right updates live.
3. **Point the app at `war3.exe` once** — the *Single-player AI* page auto-detects it, or you can browse manually.
4. **Enable key remapping if you need it** — the *Keymap & Timer* page ships 65 schemes; switch the toggle on.
5. **In game** — mana bars appear automatically; `Alt+→` / `Alt+←` zoom the camera; `Alt+F6` cycles keymap schemes; `Alt+P` toggles the timer; `F8` shows/hides the ally ultimate panel.

![Single-player AI](screenshots/07-single-ai.png)

---

## 4. Features

### 4.1 Mana & Health Bars

![Mana bars](screenshots/01-main-vision.png)

- Warcraft III 1.20e / 1.24E / 1.26 / 1.27a / 1.27b supported side by side, no conflicts.
- Colour, opacity, length and thickness adjustable, with a live in-window preview.
- Optional health-bar optimisation, one switch to turn it off.

### 4.2 Keymap & Timer

![Keymap & Timer](screenshots/02-keymap-timer.png)

- **65 built-in schemes** (13 for 真三 V3.9D, 52 for 真三 AR), ready out of the box.
- `Alt+F6` cycles schemes in game, skipping empty ones; supports single keys, multi-key macros, delays and mouse actions.
- Chat guard: remapping never fires while you are typing in chat.
- In-game floating timer on `Alt+P` (start / pause / reset).

### 4.3 Ally Ultimate Panel

![Ally panel](screenshots/03-ally-ult.png)

![In-game capture](screenshots/16-ingame-panel.png)

- Shows every ally's **ultimate** plus **skills 1 / 2 / 3**: *Ready*, remaining seconds (e.g. `26s`), *Passive*, or *Not learned*.
- After picking a hero, press `F1` twice to select yourself and the panel appears; `F8` shows/hides it.
- Optional auto-press: the app can press the keys for you at a configurable moment after Warcraft III starts.
- The panel can be scaled, dragged, locked, made transparent, hidden or sorted.

### 4.4 Camera Zoom & Latency

![Camera presets](screenshots/17-ingame-camera.png)

- `Alt+→` zooms out, `Alt+←` zooms in, six presets: 1650 / 1850 / 2100 / 2600 / 2850 / 3100 — one step per press.
- The *Common tools* page includes latency testing, control and restore, plus a one-click off switch.

![Common tools](screenshots/04-war3-tools.png)

### 4.5 Recorder

![Recorder](screenshots/05-recorder.png)

- Desktop or full-screen capture, MP4 output, 30 / 60 fps, up to 4K (540P by default).
- Text watermark and microphone / system-audio mixing; `Alt+R` starts, `Alt+T` stops.

### 4.6 Live Monitor

![Live monitor](screenshots/06-live-monitor.png)

- Douyin, Kuaishou, Huya, Douyu, Bilibili, Xiaohongshu and YouTube.
- Alerts when a stream goes live, and viewer-milestone alerts at 100 / 200 / 500 / 1000 / 2000 / 5000 / 10000 and more.

### 4.7 Single-player AI

![Single-player AI](screenshots/07-single-ai.png)

- Launch Warcraft III straight into the map list with one click.
- Repair broken AI maps, or deploy the ZhenSan AI maps to `Maps\zhensan688` automatically.

### 4.8 Resources, Videos and Music

![Resources](screenshots/08-resources.png)

- Game clients for each version, battle.net platforms (11 / KK / HF / YY) and common utilities, downloaded in-app.

![Videos](screenshots/09-video.png)

- A curated video list that plays inside the app.

![Music](screenshots/10-music.png)

- Local music player with folders, shuffle, repeat and volume; `Alt+M` pauses or resumes it in game.

### 4.9 Update & FAQ

![Update](screenshots/11-update.png)

- Silent version check at launch; results are shown as text only, never as a pop-up.
- GitHub / Gitee update sources and an HTTP proxy are configurable.

![FAQ](screenshots/12-faq.png)

- The FAQ is written as step-by-step actions.

### 4.10 Settings & Themes

![Settings](screenshots/13-settings.png)

- Four UI languages: Simplified Chinese / Traditional Chinese / English / Russian.
- Minimise to tray, auto-start, changelog, tutorial, update check, diagnostics and the disclaimer all live here.

![Appearance](screenshots/14-appearance.png)

- Light, dark, or follow the system theme.

---

## 5. Hotkeys

| Hotkey | Action | Configurable |
| --- | --- | --- |
| `Alt+→` | Zoom out through 6 presets | Yes |
| `Alt+←` | Zoom in | Yes |
| `Alt+F6` | Cycle keymap schemes | Yes |
| `Alt+P` | In-game timer | Yes |
| `Alt+R` | Start recording | Yes |
| `Alt+T` | Stop recording | Yes |
| `Alt+M` | Pause / resume music | Yes |
| `F8` | Show / hide the ally ultimate panel | Yes |

Every hotkey can be changed inside the app; duplicate combinations are detected and reported.

---

## 6. Integrity & Security Design

The published executable is not a plain wrapper — it is a **native hardened shell with an encrypted payload**:

- Business logic is embedded with ChaCha20 + HMAC-SHA256 and loaded directly in memory at launch — plaintext never touches disk.
- The `.text` section is self-checked twice: a hash filled in at build time, verified at start-up, and re-verified by a watch thread at runtime.
- Multi-layer anti-debugging (debugger attach, hardware breakpoints, parent-process traits, debug windows, timing checks, hidden threads). On detection the process exits with code `0xDEADC0DE`.
- Sensitive API names are decoded at runtime and never appear in the string table; bundled components and assets are bound by SHA-256 and re-checked at runtime.
- Symbol tables stripped, manifest neutralised.

In other words: **any modification of the binaries, or any debugger attached to the running process, makes the program refuse to run. This is intentional, not a malfunction.**

---

## 7. Licence & Legal

- The software was developed independently by me (**天光云影解说**), including all code, UI design, icons, documentation and text. **I reserve all rights to this software.**
- **Permitted**: personal, non-commercial download and use; verbatim sharing provided every file and this notice remain intact.
- **Prohibited** without written permission: decompiling, disassembling, unpacking, deobfuscating, or extracting embedded code or assets; debugging, injecting into, memory-patching or hooking the running process; removing or bypassing any integrity check, identity check, anti-debug or licensing mechanism; repacking, replacing components, renaming or redistributing; **any commercial use** (sale, rental, bundling, paid distribution); any use that breaks fair play or violates platform rules.
- Under the *Computer Software Protection Regulations*, the *Anti-Unfair Competition Law*, the *Civil Code* and Articles 285 / 286 of the *Criminal Law*, infringement may lead to civil liability (injunction, damages) and, in serious cases, criminal liability.
- Full terms: [NOTICE.md](NOTICE.md). Notice for AI agents: [AGENTS.md](AGENTS.md).

This is an independent third-party tool; it is not affiliated with the game's developer, publisher or any platform operator. Names and trademarks belong to their respective owners. In-game consequences of using this software are borne by the user.

---

## 8. Feedback

- WeChat：`zhensan688`
- QQ：`1660106432`
- Issues：https://github.com/tianyunjieshuo/war3tools/issues ｜ https://gitee.com/tianyunjieshuo/war3tools/issues

Please include the app version, Windows version and display scaling, reproduction steps, and the failing log lines.

Do **not** request or provide anything related to bypassing checks, cracking or unpacking.

---

天光云影解说 · WeChat `zhensan688` ｜ QQ `1660106432`
