@echo off
chcp 65001 >nul
cd /d "%~dp0"
set "LNK=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\May chu HN Clay.lnk"
if exist "%LNK%" (
  del "%LNK%"
  echo Da TAT tu chay khi bat may.
) else (
  powershell -NoProfile -Command "$s=(New-Object -ComObject WScript.Shell).CreateShortcut($env:LNK);$s.TargetPath=\"%~dp01-CHAY-MAY-CHU.bat\";$s.WorkingDirectory=\"%~dp0.\";$s.WindowStyle=7;$s.Save()"
  echo Da BAT tu chay khi bat may. Bam lai file nay lan nua de tat.
)
pause
