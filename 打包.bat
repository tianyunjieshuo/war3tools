@echo off
chcp 65001 >nul
echo ============================================
echo   魔兽工具箱火速版 - 加固构建
echo ============================================
pwsh -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\build_hardened.ps1"
if errorlevel 1 (
  echo 构建失败
  pause
  exit /b 1
)
echo 构建完成，安装包位于 hardened-build\out
pause