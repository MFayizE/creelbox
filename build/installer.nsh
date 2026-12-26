; Remembers that WinGet installed or upgraded Creelbox, so the install channel can
; report it (detectInstallChannel in src/main/installChannel.ts).
;
; WinGet's manifest passes --winget (InstallerSwitches.Custom) on every
; `winget install` and `winget upgrade`. The flag is kept in the registry
; because every reinstall, in-app updates included, first runs the old
; uninstaller, which empties $INSTDIR and electron-builder's own registry key.
; Each install then mirrors the registry value into a marker file beside the
; executable, which the app can check without spawning reg.exe.

!define CREELBOX_SOURCE_KEY "Software\Creelbox"

; M-207: Ask a running Creelbox to close gracefully first so its quitGate saves
; the queue and tears down child yt-dlp/FFmpeg processes, then fall back to a
; forced close only if it does not exit within the grace period.
!macro customCheckAppRunning
  Push $R0
  Push $R1
  Push $R2
  !insertmacro IS_POWERSHELL_AVAILABLE
  !insertmacro FIND_PROCESS "${APP_EXECUTABLE_FILENAME}" $R0
  ${if} $R0 == 0
    ${ifNot} ${isUpdated}
      ${ifNot} ${Silent}
        MessageBox MB_OKCANCEL|MB_ICONEXCLAMATION "$(appRunning)" /SD IDOK IDOK _creelboxGracefulClose
        Pop $R2
        Pop $R1
        Pop $R0
        Quit
      ${endIf}
    ${endIf}

    _creelboxGracefulClose:
    DetailPrint "$(appClosing)"
    ; Request a graceful close via WM_CLOSE / CloseMainWindow first.
    ${if} $IsPowerShellAvailable == 0
      nsExec::Exec `"$PowerShellPath" -NoProfile -NonInteractive -C "Get-Process | Where-Object { $$_.Path -and $$_.Path.StartsWith('$INSTDIR', 'CurrentCultureIgnoreCase') } | ForEach-Object { $$_.CloseMainWindow() | Out-Null }"`
      Pop $R2
    ${else}
      nsExec::Exec `"$CmdPath" /C taskkill /IM "${APP_EXECUTABLE_FILENAME}" /FI "USERNAME eq %USERNAME%"`
      Pop $R2
    ${endIf}

    ; Wait up to 5 seconds (10 x 500 ms) for orderly shutdown and queue save.
    StrCpy $R1 0
    _creelboxWaitLoop:
      !insertmacro FIND_PROCESS "${APP_EXECUTABLE_FILENAME}" $R0
      ${if} $R0 != 0
        Goto _creelboxClosed
      ${endIf}
      IntOp $R1 $R1 + 1
      ${if} $R1 <= 10
        Sleep 500
        Goto _creelboxWaitLoop
      ${endIf}

    ; Grace period elapsed: force-close any remaining processes under $INSTDIR.
    ${if} $IsPowerShellAvailable == 0
      nsExec::Exec `"$PowerShellPath" -NoProfile -NonInteractive -C "Get-Process | Where-Object { $$_.Path -and $$_.Path.StartsWith('$INSTDIR', 'CurrentCultureIgnoreCase') } | Stop-Process -Force"`
      Pop $R2
    ${else}
      nsExec::Exec `"$CmdPath" /C taskkill /F /IM "${APP_EXECUTABLE_FILENAME}" /FI "USERNAME eq %USERNAME%"`
      Pop $R2
    ${endIf}
    Sleep 500
  ${endIf}
  _creelboxClosed:
  Pop $R2
  Pop $R1
  Pop $R0
!macroend

!macro customInstall
  Push $R0
  Push $R1
  ClearErrors
  ${GetParameters} $R0
  ${GetOptions} $R0 "--winget" $R1
  ${ifNot} ${Errors}
    WriteRegStr HKCU "${CREELBOX_SOURCE_KEY}" "InstallSource" "winget"
  ${endIf}
  ClearErrors
  ReadRegStr $R0 HKCU "${CREELBOX_SOURCE_KEY}" "InstallSource"
  ${if} $R0 == "winget"
    FileOpen $R1 "$INSTDIR\installed-by-winget" w
    FileClose $R1
  ${endIf}
  ClearErrors
  Pop $R1
  Pop $R0
!macroend

; A reinstall runs the old uninstaller with --updated; only a real uninstall
; forgets where the install came from and offers optional user-data removal (M-343).
!macro customUnInstall
  ${ifNot} ${isUpdated}
    DeleteRegValue HKCU "${CREELBOX_SOURCE_KEY}" "InstallSource"
    DeleteRegKey /ifempty HKCU "${CREELBOX_SOURCE_KEY}"
    ${ifNot} ${Silent}
      MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "Also delete Creelbox settings, saved queue, Explore sign-ins, and downloaded tools in $APPDATA\creelbox?" /SD IDNO IDNO _creelboxKeepData
      RMDir /r "$APPDATA\creelbox"
      _creelboxKeepData:
    ${endIf}
  ${endIf}
!macroend
