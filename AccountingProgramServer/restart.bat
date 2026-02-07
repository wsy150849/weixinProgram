@echo off
echo 正在停止后端服务...
taskkill /F /IM node.exe 2>nul

echo.
echo 正在启动后端服务...
start cmd /k "cd /d %~dp0 && npm start"
