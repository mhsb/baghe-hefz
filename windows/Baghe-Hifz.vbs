' Baghe-Hifz: opens the app in its own window (no browser tabs/address bar), fully offline.
' Uses Microsoft Edge (built into Windows 10/11) or Google Chrome as the engine in "app mode".
Option Explicit
Dim sh, fs, dir, idx, data, cands, c, exe, pf, pf86, la
Set sh = CreateObject("WScript.Shell")
Set fs = CreateObject("Scripting.FileSystemObject")
dir = fs.GetParentFolderName(WScript.ScriptFullName)
If Not fs.FileExists(dir & "\index.html") Then
  MsgBox "index.html not found next to this file. Extract the whole zip first.", 16, "Baghe Hifz"
  WScript.Quit 1
End If
idx = "file:///" & Replace(Replace(dir & "\index.html", "\", "/"), " ", "%20")
pf = sh.ExpandEnvironmentStrings("%ProgramFiles%")
pf86 = sh.ExpandEnvironmentStrings("%ProgramFiles(x86)%")
la = sh.ExpandEnvironmentStrings("%LOCALAPPDATA%")
data = la & "\BagheHifz"
cands = Array( _
  pf86 & "\Microsoft\Edge\Application\msedge.exe", _
  pf & "\Microsoft\Edge\Application\msedge.exe", _
  pf & "\Google\Chrome\Application\chrome.exe", _
  pf86 & "\Google\Chrome\Application\chrome.exe", _
  la & "\Google\Chrome\Application\chrome.exe")
exe = ""
For Each c In cands
  If fs.FileExists(c) Then
    exe = c
    Exit For
  End If
Next
If exe = "" Then
  MsgBox "Microsoft Edge or Google Chrome was not found.", 16, "Baghe Hifz"
  WScript.Quit 1
End If
sh.Run """" & exe & """ --app=""" & idx & """ --user-data-dir=""" & data & """ --window-size=520,900 --no-first-run --no-default-browser-check --disable-features=Translate", 1, False
