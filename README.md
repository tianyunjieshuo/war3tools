# 魔兽工具箱火速版丨天光云影解说

面向《魔兽争霸3》1.24E（含 11 对战平台）的 Windows 工具箱，提供显蓝显血、改键与计时、拉视野、录制、直播监控、单机 AI、资源管理等功能。

> 本仓库为**部分开源**：界面代码与文档公开；核心后台程序（`keyagent.exe` 等）以编译后的二进制发布，源码不公开，禁止反编译、二次打包或用于盈利性分发。

制作人：**天光云影解说** · 微信：**zhensan688**

## 功能一览

- 显蓝显血：常驻显蓝，可调颜色与高度，兼容魔兽根目录与 11 平台 `YY` 子目录。
- 改键与计时：多方案、一键多键、延迟、鼠标动作、聊天兼容、游戏内计时悬浮窗。
- 拉视野 / 消延迟 / 技能 CD / 防崩溃。
- 录制：桌面捕获 + 自定义分辨率、帧率、水印、混音。
- 直播监控：抖音直播间开播提醒、里程碑提醒、分类密码。
- 单机 AI：指定 war3.exe、修复 AI 地图、一键注入真三 AI 图。
- 资源下载：常用魔兽资源清单与统一下载入口。

## 下载与安装

- 最新版安装包：本仓库 **Releases** 页面（同时发布到 Gitee Releases 与网盘）。
- 安装需要管理员权限（后台键盘钩子与游戏目录写入需要）。
- 安装后进游戏时建议最小化本软件，几乎不占用系统资源。

校验安装包（Windows）：

```bat
certutil -hashfile "魔兽工具箱火速版丨天光云影解说 Setup 6.0.1.exe" SHA256
```

请把得到的结果与 Release 页面公布的 SHA256 对比，一致才安装。

### 国内网盘下载

- 夸克网盘：https://pan.quark.cn/s/06a4ec8654b3
- 百度网盘：https://pan.baidu.com/s/1SrlaK1X-HA8Ti7mk-KsZ0A?pwd=tyjs （提取码：`tyjs`）

## 界面预览
<img width="2560" height="1409" alt="微信图片_20261213021014_1219_13" src="https://github.com/user-attachments/assets/e00ac968-d89c-4897-96f2-dfceadb2dccf" />
<img width="2560" height="1409" alt="微信图片_20261213021008_1218_13" src="https://github.com/user-attachments/assets/1a759ab3-310e-44e8-8f6a-aa645b527422" />
<img width="2560" height="1409" alt="微信图片_20261213021002_1217_13" src="https://github.com/user-attachments/assets/f802508a-128f-4333-ac03-e112601a8066" />
<img width="2560" height="1409" alt="微信图片_20261213020947_1216_13" src="https://github.com/user-attachments/assets/078bc8de-e713-453d-9a8c-02bb1531d2f0" />
<img width="2560" height="1409" alt="微信图片_20261213020939_1215_13" src="https://github.com/user-attachments/assets/193abad8-aea1-4189-8f48-66be95748f26" />
<img width="2560" height="1409" alt="微信图片_20261213020928_1214_13" src="https://github.com/user-attachments/assets/c8b4ad59-5e62-4c08-9710-d1ff5f34bd73" />
<img width="2560" height="1409" alt="微信图片_20261213021120_1225_13" src="https://github.com/user-attachments/assets/9a178552-b6f3-4fad-abce-046f2cb781a2" />
<img width="2560" height="1409" alt="微信图片_20261213021103_1224_13" src="https://github.com/user-attachments/assets/db135441-010d-4c12-b1d3-c99b6fc1786a" />
<img width="2560" height="1409" alt="微信图片_20261213021050_1223_13" src="https://github.com/user-attachments/assets/30f8b6e6-a036-42d7-9390-f48fba3fb346" />
<img width="2560" height="1409" alt="微信图片_20261213021035_1222_13" src="https://github.com/user-attachments/assets/92e61643-b5c9-4b4b-b10f-e326ae13c742" />
<img width="2560" height="1409" alt="微信图片_20261213021029_1221_13" src="https://github.com/user-attachments/assets/1b7d8362-6958-470f-b3ba-7c35fbb3c875" />
<img width="2560" height="1409" alt="微信图片_20261213021022_1220_13" src="https://github.com/user-attachments/assets/14de00c2-b2f2-46d8-8583-816496e1fb8f" />



## 视频教程

在抖音搜索：**魔兽工具箱火速版教程**（作者：天光云影解说）。

## 公开仓库不包含什么

以下内容属于私有核心，不在公开仓库中：

- 核心 C 源码；
- `src/assets/.superpass.json`（超级密码哈希文件，构建时注入，已 gitignore）；
- 代码签名证书、授权/验证服务相关代码。

公开仓库中的 `renderer.js` / `preload.js` 为界面层；`main.js` 为可公开的主进程框架，核心功能通过编译后的二进制提供。

## 安全问题反馈

发现安全问题或严重 bug 请通过 Issues 反馈。不要在公开 issue 中粘贴密码、令牌或他人隐私信息。

## 许可说明

- 界面源码与文档：允许查看、学习；未经许可不得用于同类商业产品。
- 编译后的核心程序与二进制资源：**闭源**，禁止反编译、修改、二次分发或用于任何盈利用途。
- 软件按“现状”提供，不附带任何明示或暗示担保。详见软件内「免责声明」。

---

天光云影解说 · 微信 zhensan688
