# 魔兽工具箱火速版丨天光云影解说

面向《魔兽争霸3》的 Windows 工具箱，提供显蓝显血、改键与计时、拉视野、消延迟、技能冷却、录制、直播监控、单机 AI、资源管理等功能。

> 本仓库为**部分开源**：界面代码与文档公开；核心后台程序以编译后的二进制形式发布，源码不公开，禁止反编译、二次打包或用于盈利性分发。

制作人：**天光云影解说** · 微信：**zhensan688**

## 功能一览

- 显蓝显血：支持魔兽 1.20e / 1.24E / 1.26 / 1.27a / 1.27b 等版本，多版本共存互不冲突；显蓝颜色、长度、宽度、高度可调。
- 改键与计时：内置 65 套默认改键方案（真三V3.9D 13 套、真三AR 52 套），安装后自动提供「默认」「真三V3.9D」「真三AR」三套完整方案；支持多游戏目录、游戏内切换热键、一键多键、延迟、鼠标动作、聊天兼容、游戏内计时悬浮窗。
- 拉视野 / 消延迟 / 技能冷却 / 防崩溃 / 血条优化。
- 录制：桌面捕获 + 自定义分辨率、帧率、水印、混音，默认 540P。
- 直播监控：抖音、快手、虎牙、斗鱼、B站、小红书、YouTube 等平台开播提醒、里程碑提醒、分类密码。
- 单机 AI：指定 war3.exe、修复 AI 地图、一键铺设真三 AI 图。
- 其他：音乐播放器、资源下载、顶部使用教程入口。

## 下载与安装

- **国内下载（Gitee，推荐）：** https://gitee.com/tianyunjieshuo/war3tools/releases
- **国外下载（GitHub）：** https://github.com/tianyunjieshuo/war3tools/releases

### 命令行一键安装

在 PowerShell 中执行：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://github.com/tianyunjieshuo/war3tools/releases/latest/download/install.ps1 | iex"
```

安装需要管理员权限；如果首次运行时出现 Windows SmartScreen 提示，请点击「更多信息」，再点击「仍要运行」。

### 校验安装包（Windows）

```bat
certutil -hashfile "魔兽工具箱火速版丨天光云影解说 Setup 6.0.2.exe" SHA256
```

V6.0.2 正确 SHA256：

```text
9150D4D61DD7B3FC159714857A647B262FFB4E0FACD9653DD1F3A64633A0AAA2
```

请把得到的结果与 Release 页面公布的 SHA256 对比，一致才安装。

### 系统要求

- Windows 10 1809 以上 / Windows 11，64 位系统
- 不支持 Windows 7 / Windows 8.1 / 32 位系统

### 国内网盘下载（备用）

- 夸克网盘：https://pan.quark.cn/s/06a4ec8654b3
- 百度网盘：https://pan.baidu.com/s/1SrlaK1X-HA8Ti7mk-KsZ0A?pwd=tyjs （提取码：`tyjs`）

## 界面预览

<img width="2560" height="1409" alt="界面预览" src="https://github.com/user-attachments/assets/e00ac968-d89c-4897-96f2-dfceadb2dccf" />
<img width="2560" height="1409" alt="界面预览" src="https://github.com/user-attachments/assets/1a759ab3-310e-44e8-8f6a-aa645b527422" />
<img width="2560" height="1409" alt="界面预览" src="https://github.com/user-attachments/assets/f802508a-128f-4333-ac03-e112601a8066" />
<img width="2560" height="1409" alt="界面预览" src="https://github.com/user-attachments/assets/078bc8de-e713-453d-9a8c-02bb1531d2f0" />
<img width="2560" height="1409" alt="界面预览" src="https://github.com/user-attachments/assets/193abad8-aea1-4189-8f48-66be95748f26" />
<img width="2560" height="1409" alt="界面预览" src="https://github.com/user-attachments/assets/c8b4ad59-5e62-4c08-9710-d1ff5f34bd73" />
<img width="2560" height="1409" alt="界面预览" src="https://github.com/user-attachments/assets/9a178552-b6f3-4fad-abce-046f2cb781a2" />
<img width="2560" height="1409" alt="界面预览" src="https://github.com/user-attachments/assets/db135441-010d-4c12-b1d3-c99b6fc1786a" />
<img width="2560" height="1409" alt="界面预览" src="https://github.com/user-attachments/assets/30f8b6e6-a036-42d7-9390-f48fba3fb346" />
<img width="2560" height="1409" alt="界面预览" src="https://github.com/user-attachments/assets/92e61643-b5c9-4b4b-b10f-e326ae13c742" />
<img width="2560" height="1409" alt="界面预览" src="https://github.com/user-attachments/assets/1b7d8362-6958-470f-b3ba-7c35fbb3c875" />
<img width="2560" height="1409" alt="界面预览" src="https://github.com/user-attachments/assets/14de00c2-b2f2-46d8-8583-816496e1fb8f" />

## 视频教程

在抖音搜索：**魔兽工具箱火速版教程**（作者：天光云影解说）。

## 公开仓库不包含什么

以下内容属于私有核心，不在公开仓库中：

- 核心原生源码；
- 超级密码校验文件；
- 代码签名证书、授权与验证相关代码。

公开仓库中的 `renderer.js` / `preload.js` 为界面层；`main.js` 为主进程框架，核心功能通过编译后的二进制提供。

## 安全问题反馈

发现安全问题或严重 bug 请通过 Issues 反馈。不要在公开 issue 中粘贴密码、令牌或他人隐私信息。

## 许可说明

- 界面源码与文档：允许查看、学习；未经许可不得用于同类商业产品。
- 编译后的核心程序与二进制资源：**闭源**，禁止反编译、修改、二次分发或用于任何盈利用途。
- 软件按“现状”提供，不附带任何明示或暗示担保。详见软件内「免责声明」。

---

天光云影解说 · 微信 zhensan688