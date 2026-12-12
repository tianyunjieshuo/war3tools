@echo off
echo ============================================
echo   War3Tools ManaBar - Build Script
echo   By: TianGuangYunYing  WeChat: zhensan688
echo ============================================
echo.

set ELECTRON_RUN_AS_NODE=
set HTTP_PROXY=
set HTTPS_PROXY=
set http_proxy=
set https_proxy=
set ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
set ELECTRON_BUILDER_BINARIES_MIRROR=https://npmmirror.com/mirrors/electron-builder-binaries/

echo [1/2] Installing dependencies...
call npm install --no-proxy

echo [2/2] Building Windows installer...
call npx electron-builder --win

echo.
echo Done! Output in dist folder:
echo   - War3Tools Setup 3.0.0.exe  (installer)
echo   - win-unpacked\War3Tools.exe  (portable)
pause
