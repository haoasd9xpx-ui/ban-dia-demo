@echo off
rem Bu duong dan he thong (mot so may bi thieu System32 trong PATH)
set "PATH=%SystemRoot%\System32;%SystemRoot%;%SystemRoot%\System32\Wbem;%SystemRoot%\System32\WindowsPowerShell\v1.0;%ProgramFiles%\nodejs;%ProgramFiles(x86)%\nodejs;%APPDATA%\npm;%LOCALAPPDATA%\Programs\nodejs;%PATH%"
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo. & echo CHUA CO NODE.JS tren may nay. & echo Vao https://nodejs.org tai ban LTS, cai dat ^(bam Next den het^), roi bam dup lai file nay. & echo. & pause & exit /b)
node trien-khai.js
pause
