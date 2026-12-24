@echo off
chcp 65001 >nul
title May chu Ha Noi Clay Shooting
cd /d "%~dp0"
if not exist "node\node.exe" (
  echo Khong tim thay node\node.exe. Hay giai nen ca thu muc truoc khi chay.
  pause
  exit /b
)
"node\node.exe" server.js
echo.
echo May chu da dung.
pause
