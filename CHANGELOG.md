# 更新记录 · Changelog

**魔兽工具箱火速版丨天光云影解说** · **Warcraft III Hot Toolbox**

每条记录先中文、后英文。当前版本 **V6.0.93**。
Each entry is given in Chinese first, then in English. Current version **V6.0.93**.

---

## V6.0.93（当前版本 / current）

- 【调整】队友大招：进入地图后 30 秒内（含第 30 秒）连续按两次 F1，才会显示本局的大招面板；到第 31 秒本局不再显示，并给出客气提示。
- 【优化】自动连按改为进入地图第 15 秒起连续按 8 次 F1，间隔约 300ms；只需勾选开关，不能自选时间，默认不勾选。
- 【不变】V6.0.92 的阵营锁定修复、孙权大招显示、显蓝显血、拉视野、改键、计时器与其余界面保持原样。

- **Adjusted**: the ally-ultimates panel appears only if F1 is pressed twice within 30 seconds of entering the map (the 30th second still counts); from the 31st second it stays off for the rest of the match, with a polite notice.
- **Improved**: auto-tap now starts at second 15 after entering the map and taps F1 8 times at about 300 ms intervals; just tick the option — no time setting, off by default.
- **Unchanged**: the V6.0.92 side-lock fix, Sun Quan's ultimate display, mana bars, camera range, hotkeys, timer and every other screen stay as they were.

## V6.0.92（历史版本 / previous）

- 【修复】队友大招：修复锁定阵营后被错误改判、导致敌方英雄出现在面板的问题；锁定后整局不再改判，点敌方英雄查看装备也不会改变结果。
- 【修复】重新连接游戏时沿用本局已经锁定的阵营，不再重新识别。
- 【不变】孙权大招显示、52 秒确认、自动连按 F1、显蓝显血、拉视野、改键、计时器与其余界面保持 V6.0.91。

- **Fixed**: the ally-ultimates panel could switch sides after the side was locked, letting enemy heroes appear; the side now stays fixed for the whole match, even when viewing an enemy hero.
- **Fixed**: reconnecting to the same game now keeps the locked side instead of identifying it again.
- **Unchanged**: Sun Quan's ultimate display, the 52-second confirmation, auto F1, mana bars, camera range, hotkeys, timer and every other screen stay exactly as V6.0.91.

## V6.0.91（历史版本 / previous）

- 【调整】队友大招：进入地图后 52 秒内连续按两次 F1，才会显示本局的大招面板；暂停监控的时间不计入这 52 秒。
- 【优化】自动连按 6 次 F1 改为进入地图后自动触发，只需勾选开关，不再需要设置时间；默认不勾选。
- 【不变】孙权大招显示、显蓝显血、拉视野、改键、计时器与其余界面保持 V6.0.90。

- **Adjusted**: the ally-ultimates panel now appears only if F1 is pressed twice in quick succession within 52 seconds of entering the map; time spent with monitoring paused does not count.
- **Improved**: auto-tap 6× F1 now runs automatically after entering the map — just tick the option, no time setting; off by default.
- **Unchanged**: Sun Quan's ultimate display, mana bars, camera range, hotkeys, timer and every other screen stay exactly as V6.0.90.

## V6.0.90（历史版本 / previous）

- 【回退】队友大招恢复为 V6.0.83 版本的行为：孙权的大招“复仇”重新按始终可用显示并计入已就绪人数。
- 【不变】显蓝显血、拉视野、改键、计时器、功勋记录与其余界面全部保持 V6.0.89，没有做任何改动。

- **Restored**: the ally-ultimates panel behaves as V6.0.83 again — Sun Quan's ultimate "Vengeance" is shown as always ready and counted as ready.
- **Unchanged**: mana bars, camera range, hotkeys, timer, merit records and every other screen stay exactly as V6.0.89.

## V6.0.89（历史版本 / previous）

- 【回退】队友大招恢复为 V6.0.85 版本的识别方式：开局连按 F1 锁定自己的英雄，操作与 V6.0.85 完全一致。
- 【不变】显蓝显血、拉视野、改键、计时器、功勋记录与其余界面全部保持 V6.0.88，没有做任何改动。

- **Restored**: the ally-ultimates detection behaves exactly as V6.0.85 — double-tap F1 at the start of a match to lock onto your own hero.
- **Unchanged**: mana bars, camera range, hotkeys, timer, merit records and every other screen stay exactly as V6.0.88.

## V6.0.88（历史版本 / previous）

- 【修复】尚未选出自己的英雄时，连续按 F1 不会再误把队友当成自己、误开队友大招面板；选出英雄后连按 F1 的用法与之前一致。
- 【优化】本地记录保存方式改进：重装软件或记录出现异常时，已保存的内容更容易恢复。
- 【同步】显蓝显血、拉视野、改键、计时器与其余界面保持 V6.0.86 的手感与布局。

- **Fixed**: pressing F1 repeatedly before choosing your own hero no longer mistakes a teammate for yourself or opens the ally-ultimates panel; after you pick a hero, double-tapping F1 works exactly as before.
- **Improved**: local records are kept in a sturdier way, so saved content is easier to recover after a reinstall or a data problem.
- **Synced**: mana bars, camera range, hotkeys, timer and the rest of the UI keep the same feel and layout as V6.0.86.

## V6.0.87（历史版本 / previous）

- 【优化】本地记录保存方式改进：重装软件或记录出现异常时，已保存的内容更容易恢复；界面与全部功能保持不变。
- 【同步】安装包与随包组件同步更新，显蓝显血、拉视野、改键、计时器、队友大招等体验与 V6.0.86 一致。

- **Improved**: local records are now kept in a sturdier way, so saved content is easier to recover after a reinstall or an unexpected data problem; the UI and every feature stay the same.
- **Synced**: installer and bundled components were rebuilt; mana bars, camera range, hotkeys, timer and ally ultimates behave exactly as in V6.0.86.

## V6.0.86（历史版本 / previous）

- 【优化】升级内部安全模块，提升软件自身的防护能力；界面与全部功能保持不变。
- 【同步】安装包与随包组件整体更新，显蓝显血、拉视野、改键、计时器、队友大招等体验与 V6.0.85 一致。

- **Improved**: the internal security module has been upgraded for stronger protection; the UI and every feature stay the same.
- **Synced**: installer and bundled components were rebuilt; mana bars, camera range, hotkeys, timer and ally ultimates behave exactly as in V6.0.85.

## V6.0.85

- 【修复】部分电脑上拉视野（Alt+← / Alt+→）会把游戏弄闪退的问题：现在连续快速切换远近也不会再退出游戏。
- 【优化】拉视野切换更稳，按一次只走一档，不会偶尔跳两档。
- 【说明】本次只修拉视野，界面与显蓝显血、改键、计时器、队友大招、录制、音乐等功能与 V6.0.84 完全一致。

- **Fixed**: on some PCs, zooming the camera (`Alt+←` / `Alt+→`) could crash the game. Rapid back-and-forth switching no longer exits Warcraft III.
- **Improved**: camera stepping is more stable — one preset per press, with no accidental double jumps.
- **Note**: only the camera was touched; UI and every other feature are identical to V6.0.84.

## V6.0.43

- 【修复】队友大招后台偶尔反复重启，导致游戏掉帧、鼠标持续转圈以及误提示“后台监控未连接”，已修复。
- 【优化】后台功能优先从安装目录随包运行，减少安全软件拦截误报。

- **Fixed**: the ally-ultimate background service could restart repeatedly, causing frame drops, a spinning cursor and a false "monitor not connected" warning.
- **Improved**: background features now run from the install folder, reducing false positives from security software.

## V6.0.42

- 【移除】彻底删除“设置与恢复”功能；改键与计时器标题栏新增“一键恢复默认改键方案”，可将全部游戏目录恢复为出厂默认方案，其它设置不受影响。
- 【优化】统一队友大招规则说明五个小标题的颜色。
- 【精简】安全中心说明删除冗余描述。
- 【同步】以上文案同步更新简体 / 繁体 / 英文 / 俄文翻译。

- **Removed**: the old "Settings & restore" feature; a "restore default keymaps" action now sits in the Keymap & Timer title bar and resets every game folder to factory schemes without touching other settings.
- **Improved**: the five sub-headings in the ally rules are now colour-consistent.
- **Trimmed**: redundant wording in the security centre.
- **Synced**: all copy updated in Simplified Chinese / Traditional Chinese / English / Russian.

## V6.0.41

- 【新增】软件启动后 5 秒内“队友大招”页签显示“正在连接中”并暂时不可点击，5 秒后恢复为“队友大招”并可正常点击。
- 【优化】“启动魔兽争霸3+自动进入选择地图”会在发送快捷键前自动将魔兽争霸3窗口置顶并激活，提升进入创建游戏界面的成功率。
- 【优化】精简队友大招页按钮栏布局，界面更简洁。
- 【同步】以上新增与调整文案同步更新简体 / 繁体 / 英文 / 俄文翻译。

- **Added**: for the first 5 seconds after launch, the "Ally Ultimates" tab shows "Connecting…" and is not clickable; it then returns to normal.
- **Improved**: "Launch Warcraft III + open the map list" now brings the game window to the front before sending keys, improving reliability.
- **Improved**: the ally page button bar was simplified for a cleaner layout.
- **Synced**: all copy updated in the four UI languages.

## V6.0.40

- 【修复】修复挑战勋章点击后图片无法正常显示的问题：全部 20 枚挑战勋章均使用专属勋章图标，勋章墙与点击放大预览均可正常显示。
- 【同步】勋章名称同步更新简体 / 繁体 / 英文 / 俄文四语言翻译。

- **Fixed**: challenge medal images failed to show on click; all 20 medals now use their own icons in both the wall and the enlarged preview.
- **Synced**: medal names translated into all four UI languages.

## V6.0.3

- 【优化】功能细节与体验改进。

- **Improved**: feature details and overall experience.

## V6.0.2

- 【优化】界面与功能稳定性改进。

- **Improved**: UI and stability.

## V6.0.1

- 【优化】界面与功能稳定性改进。

- **Improved**: UI and stability.
