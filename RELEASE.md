# 发布流程（维护者用，不要公开提交私钥或密码）

## 发布前检查

1. 源码里不能出现任何明文密码、令牌、私钥。发布前执行：
   ```bash
   grep -rniE "(password|passwd|secret|token)[[:space:]]*=" src --include="*.js" --include="*.html" --include="*.json"
   ```
   检查输出里是否有可疑明文。超级密码只以哈希存在 `src/assets/.superpass.json`（已 gitignore）。
2. `src/main.js` 的 `webPreferences` 必须包含 `devTools: false`。
3. 确认 `.gitignore` 已忽略 `dist/`、`node_modules/`、`.superpass.json`、证书文件。
4. 确认公开仓库里没有 `src/csrc/` 的核心源码。

## 构建

```bash
npm install
npm run dist
```

产物：`dist/魔兽工具箱火速版丨天光云影解说 Setup 6.0.1.exe`

## 计算校验值

```bat
certutil -hashfile "dist\魔兽工具箱火速版丨天光云影解说 Setup 6.0.1.exe" SHA256
```

把结果写进 Release 说明，让用户可核对安装包是否被二次打包。

## 上传到 GitHub Releases

```bash
gh release create v6.0.1 "dist/魔兽工具箱火速版丨天光云影解说 Setup 6.0.1.exe" \
  --title "V6.0.1" \
  --notes-file src/assets/CHANGELOG.txt
```

## 上传到 Gitee Releases

1. 打开 Gitee 仓库 → 发行版 → 新建版本。
2. 上传同一个安装包，填入版本号与更新日志。
3. 把 SHA256 一并粘贴到说明里。

## 同步源码到两个平台

```bash
git remote add github https://github.com/你的账号/war3tools.git
git remote add gitee  https://gitee.com/你的账号/war3tools.git
git push github main
git push gitee main
```

## 上传后

- 百度网盘 / 夸克网盘作为国内备用下载，链接保持不变。
- 用 VirusTotal 与本机 Defender 扫描安装包，确认没有误报。
- 在软件内「检查更新 / 文档入口」填入 Release 或 Gitee 地址。
