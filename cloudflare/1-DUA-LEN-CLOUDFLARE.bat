@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Chua co Node.js. Tai ban LTS tai https://nodejs.org roi chay lai file nay. & pause & exit /b)
node trien-khai.js
pause
