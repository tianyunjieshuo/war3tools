; 自定义安装脚本：把安装器选择的语言写入注册表，供应用首次启动读取
; electron-builder 通过 nsis.include 引入，customInstall 宏在文件安装后调用

; 覆盖安装前先结束正在运行的主程序与后台组件：它们会占着 resources 目录与运行时文件，
; 不先退出会出现“C:\Program Files\war3tools\resources 不可用”导致安装失败。
!macro customInit
  nsExec::ExecToLog 'taskkill /F /IM "魔兽工具箱火速版丨天光云影解说.exe"'
  nsExec::ExecToLog 'taskkill /F /IM tianguangyunying4.exe'
  nsExec::ExecToLog 'taskkill /F /IM tianguangyunying8.exe'
  nsExec::ExecToLog 'taskkill /F /IM tianguangyunying9.exe'
  nsExec::ExecToLog 'taskkill /F /IM war3timer.exe'
  Sleep 400
!macroend

!macro customInstall
  ${If} $LANGUAGE == ${LANG_SIMPCHINESE}
    WriteRegStr HKCU "Software\TianGuangYun\war3tools" "language" "zh-CN"
  ${ElseIf} $LANGUAGE == ${LANG_TRADCHINESE}
    WriteRegStr HKCU "Software\TianGuangYun\war3tools" "language" "zh-TW"
  ${ElseIf} $LANGUAGE == ${LANG_RUSSIAN}
    WriteRegStr HKCU "Software\TianGuangYun\war3tools" "language" "ru"
  ${ElseIf} $LANGUAGE == ${LANG_ENGLISH}
    WriteRegStr HKCU "Software\TianGuangYun\war3tools" "language" "en"
  ${EndIf}

  ; 把后台组件预置到用户级 %APPDATA%\war3tools\runtime（与旧版本相同的路径）。
  ; 1) 旧版本用户此前在 360 等安全软件里为这些路径添加的信任项可以继续沿用；
  ; 2) 改由安装器一次性写入，主程序启动时不再现场释放 exe，减少“文件保护”类拦截；
  ; 3) 若当前安装上下文不是最终用户（标准用户借管理员账号提权安装），应用会自动回退到
  ;    安装目录 resources\runtime 随包组件，并在界面给出安全拦截处理引导。
  SetShellVarContext current
  CreateDirectory "$APPDATA\war3tools\runtime"
  ; 清理旧版本运行时文件与旧日志，避免残留旧名称
  Delete "$INSTDIR\resources\runtime\ffmpeg.exe"
  Delete "$INSTDIR\resources\runtime\hp120.exe"
  Delete "$INSTDIR\resources\runtime\injector.exe"
  Delete "$INSTDIR\resources\runtime\keyagent.exe"
  Delete "$INSTDIR\resources\runtime\ManaBar127.mix"
  Delete "$INSTDIR\resources\runtime\vmguard.exe"
  Delete "$INSTDIR\resources\runtime\W3ManaBars.mix"
  Delete "$INSTDIR\resources\runtime\war3ally.exe"
  Delete "$INSTDIR\resources\runtime\war3timer.exe"
  Delete "$APPDATA\war3tools\runtime\ffmpeg.exe"
  Delete "$APPDATA\war3tools\runtime\hp120.exe"
  Delete "$APPDATA\war3tools\runtime\injector.exe"
  Delete "$APPDATA\war3tools\runtime\keyagent.exe"
  Delete "$APPDATA\war3tools\runtime\ManaBar127.mix"
  Delete "$APPDATA\war3tools\runtime\vmguard.exe"
  Delete "$APPDATA\war3tools\runtime\W3ManaBars.mix"
  Delete "$APPDATA\war3tools\runtime\war3ally.exe"
  Delete "$APPDATA\war3tools\runtime\war3timer.exe"
  Delete "$APPDATA\war3tools\runtime\TianGuangYunYing_ally.log"
  Delete "$APPDATA\war3tools\runtime\war3ally_none.ini"
  SetOverwrite on
  CopyFiles /SILENT "$INSTDIR\resources\runtime\tianguangyunying4.exe" "$APPDATA\war3tools\runtime"
  CopyFiles /SILENT "$INSTDIR\resources\runtime\tianguangyunying9.exe" "$APPDATA\war3tools\runtime"
  CopyFiles /SILENT "$INSTDIR\resources\runtime\tianguangyunying8.exe" "$APPDATA\war3tools\runtime"
  CopyFiles /SILENT "$INSTDIR\resources\runtime\tianguangyunying3.exe" "$APPDATA\war3tools\runtime"
  CopyFiles /SILENT "$INSTDIR\resources\runtime\tianguangyunying2.exe" "$APPDATA\war3tools\runtime"
  CopyFiles /SILENT "$INSTDIR\resources\runtime\tianguangyunying7.mix" "$APPDATA\war3tools\runtime"
  CopyFiles /SILENT "$INSTDIR\resources\runtime\tianguangyunying5.mix" "$APPDATA\war3tools\runtime"
  ; 覆盖安装时旧版卸载器可能移除快捷方式，这里始终重建并确保指向安装后的 exe。
  CreateShortCut "$DESKTOP\魔兽工具箱火速版丨天光云影解说.lnk" "$INSTDIR\魔兽工具箱火速版丨天光云影解说.exe" "" "$INSTDIR\魔兽工具箱火速版丨天光云影解说.exe" 0
  CreateShortCut "$SMPROGRAMS\魔兽工具箱火速版丨天光云影解说.lnk" "$INSTDIR\魔兽工具箱火速版丨天光云影解说.exe" "" "$INSTDIR\魔兽工具箱火速版丨天光云影解说.exe" 0
  SetShellVarContext all
  CreateShortCut "$DESKTOP\魔兽工具箱火速版丨天光云影解说.lnk" "$INSTDIR\魔兽工具箱火速版丨天光云影解说.exe" "" "$INSTDIR\魔兽工具箱火速版丨天光云影解说.exe" 0
  CreateShortCut "$SMPROGRAMS\魔兽工具箱火速版丨天光云影解说.lnk" "$INSTDIR\魔兽工具箱火速版丨天光云影解说.exe" "" "$INSTDIR\魔兽工具箱火速版丨天光云影解说.exe" 0
!macroend
