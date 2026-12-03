@echo off
rem Creates "Baghe Hifz" shortcuts on the Desktop and in the Start Menu.
set "HERE=%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$w=New-Object -ComObject WScript.Shell; foreach($p in @([Environment]::GetFolderPath('Desktop'),[Environment]::GetFolderPath('Programs'))){ $s=$w.CreateShortcut((Join-Path $p 'Baghe Hifz.lnk')); $s.TargetPath=(Join-Path $env:WINDIR 'System32\wscript.exe'); $s.Arguments='\"'+(Join-Path '%HERE%' 'Baghe-Hifz.vbs')+'\"'; $s.WorkingDirectory='%HERE%'; $s.IconLocation=(Join-Path '%HERE%' 'baghe.ico'); $s.Save() }"
echo.
echo Done. Open "Baghe Hifz" from the Desktop or the Start Menu.
pause
