# 发布流程（维护者用，不要公开提交私钥或密码）

本项目固定仓库：

- GitHub：https://github.com/tianyunjieshuo/war3tools
- Gitee：https://gitee.com/tianyunjieshuo/war3tools

## 0. 先解决 Git 的目录归属提示（本机只需要做一次）

本项目在局域网共享目录里，Git 可能报 `dubious ownership`：

```powershell
git config --global --add safe.directory "<项目目录>"
```

## 1. 发布前检查

1. 更新日志必须是清理后的版本（不能出现 `Game.dll`、`ManaBar127`、`KeyDim`、`AES-256`、注册表、注入、平台目录结构、进程检测等原理性文字）。
2. `version.json` 的 `version`、`downloadUrl`、`notes` 必须和本次版本一致。
3. 确认以下目录/文件已被 `.gitignore` 忽略，**绝对不要提交**：
   - `src/csrc/`（核心原生源码）
   - `gate-src/`（显蓝守护壳源码与密钥）
   - `tools/`（加固构建脚本）
   - `hardened-build/`、`dist/`、`node_modules/`、`out/`
   - `src/assets/.superpass.json`、`*.pfx`、`*.pem`、`*.key` 等
4. 检查会被提交的文件：

```powershell
git status
git check-ignore -v hardened-build gate-src tools src/csrc
```

5. 当前工作区里 `README.md` 处于“已删除”状态。如果不打算删除它：

```powershell
git restore README.md
```

## 2. 重新构建加固安装包

```powershell
npm install
npm run dist
```

产物：`hardened-build/out/魔兽工具箱火速版丨天光云影解说 Setup 6.0.2.exe`

验证要求：
- 正常启动：真实界面可用，任务管理器 4 个进程
- 调试器附着主程序：退出码 `0xDEADC0DE`
- 篡改 keyagent `.text`：退出码 `0xDEADC0DE`
- 篡改 `.jsc` 密文：启动退出码 `0xDE`（222）
- 调试参数（`--remote-debugging-port` / `--inspect`）启动：退出码 `0xDE`
- 确认打包后的 `app.asar` 里更新日志与 `src/assets/CHANGELOG.txt` 一致

## 3. 生成发布包

把最终安装包复制到 `dist/`，再生成 `dist/发布包_V6.0.2/`：

- `01_GitHub与网盘上传/`：完整安装包、blockmap、`SHA256校验.txt`、`更新日志_V6.0.2.txt`
- `02_Gitee分卷上传/`：3 个分卷、`Gitee合并脚本与说明.zip`、`分卷SHA256.txt`
- `03_仓库与版本文件/`：`version.json`
- `Release说明_V6.0.2.txt`：直接复制到 GitHub/Gitee 发行版正文

Gitee 单个附件不能超过 100MB，所以 215MB 安装包必须拆成 3 个分卷（每个 95MB 以内）。拆分后要实际合并一次并确认 SHA256 与原安装包一致。

## 4. 推送源码到 GitHub 和 Gitee

只提交公开需要的内容，不要用 `git add -A` 把忽略项或旧归档带进去：

```powershell
git status
git add .gitignore package.json package-lock.json RELEASE.md version.json install.ps1 打包.bat src tests
git status
git commit -m "发布 V6.0.2：默认 65 套改键方案与多项体验优化"
git push origin main
git push gitee main
```

如果 Git 弹出登录：
- GitHub：输入 GitHub 账号 + Personal Access Token（或已登录的 Git Credential Manager）
- Gitee：输入 Gitee 账号 + 密码 / 私人令牌

推送后打开两个仓库确认首页文件已更新，且 `src/csrc`、`gate-src`、`tools`、`hardened-build` 没有出现在仓库里。

## 5. 发布 GitHub Release

网页方式：
1. 打开 https://github.com/tianyunjieshuo/war3tools/releases
2. 点击 `Draft a new release`
3. Tag 填 `v6.0.2`，Target 选 `main`，标题填 `V6.0.2`
4. 正文粘贴 `Release说明_V6.0.2_中英双语.md`
5. 上传附件：`魔兽工具箱火速版丨天光云影解说 Setup 6.0.2.exe`、`install.ps1`（命令行安装必传）、`SHA256校验.txt`（脚本校验 SHA256 用），可选再传 `更新日志_V6.0.2.txt`
6. 点击 `Publish release`

发布后用户即可用命令行一键安装：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://github.com/tianyunjieshuo/war3tools/releases/latest/download/install.ps1 | iex"
```

命令行方式（已安装 `gh` 并登录时）：

```powershell
gh release create v6.0.2 "dist/发布包_V6.0.2/01_GitHub与网盘上传/魔兽工具箱火速版丨天光云影解说 Setup 6.0.2.exe" "dist/发布包_V6.0.2/01_GitHub与网盘上传/install.ps1" "dist/发布包_V6.0.2/01_GitHub与网盘上传/SHA256校验.txt" --title "V6.0.2" --notes-file "dist/发布包_V6.0.2/Release说明_V6.0.2_中英双语.md"
```

如果 `v6.0.2` 已存在，用：

```powershell
gh release upload v6.0.2 "dist/发布包_V6.0.2/01_GitHub与网盘上传/魔兽工具箱火速版丨天光云影解说 Setup 6.0.2.exe" "dist/发布包_V6.0.2/01_GitHub与网盘上传/install.ps1" "dist/发布包_V6.0.2/01_GitHub与网盘上传/SHA256校验.txt" --clobber
```

## 6. 发布 Gitee Release

1. 打开 https://gitee.com/tianyunjieshuo/war3tools/releases
2. 点击「新建发行版」
3. 版本号/Tag 填 `v6.0.2`，标题填 `V6.0.2`
4. 正文粘贴 `Release说明_V6.0.2_中英双语.md`
5. 上传附件（全部在 `02_Gitee分卷上传` 目录）：
   - `war3tools_v6.0.2_part1.bin`
   - `war3tools_v6.0.2_part2.bin`
   - `war3tools_v6.0.2_part3.bin`
   - `Gitee合并脚本与说明.zip`
   - `分卷SHA256.txt`（可选）
6. 发布

注意：Gitee 单个附件必须小于 100MB，不要上传完整安装包；三个分卷必须全部上传，缺一不可。

## 7. 发布后验证

1. 用无痕窗口打开两个发行版页面，确认附件能下载。
2. 下载 GitHub 完整安装包，核对 SHA256：
   `9150D4D61DD7B3FC159714857A647B262FFB4E0FACD9653DD1F3A64633A0AAA2`
3. 下载 Gitee 三个分卷和合并脚本，解压后运行 `合并.bat`，合并产物 SHA256 应与上面一致。
4. 在另一台电脑安装测试；确认更新日志显示的是清理后的文案。
5. 用 Defender / VirusTotal 扫一下安装包。

## 8. 如果以后在软件内启用更新检测

`src/lib/config-defaults.js` 的 `updateUrl` 默认是空字符串（空 = 不联网检测）。要启用时，把它指向仓库里的 `version.json` 原始地址，例如：

- Gitee：`https://gitee.com/tianyunjieshuo/war3tools/raw/main/version.json`
- GitHub：`https://raw.githubusercontent.com/tianyunjieshuo/war3tools/main/version.json`

每次发新版只改仓库根目录的 `version.json`（version / notes / downloadUrl），客户端就会提示更新。