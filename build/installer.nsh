; 自定义安装脚本：把安装器选择的语言写入注册表，供应用首次启动读取
; electron-builder 通过 nsis.include 引入，customInstall 宏在文件安装后调用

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
!macroend
