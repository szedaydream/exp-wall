@echo off
setlocal
cd /d "%~dp0"
title szedaydream - Portfolio

where npm.cmd >nul 2>nul
if errorlevel 1 (
  echo.
  echo Node.js / npm was not found.
  echo Please install Node.js from https://nodejs.org/ and try again.
  echo.
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo.
  echo Installing dependencies for the first time...
  echo.
  call npm.cmd install
  if errorlevel 1 (
    echo.
    echo Dependency installation failed. Check your network and try again.
    echo.
    pause
    exit /b 1
  )
)

echo.
echo Starting the portfolio site...
echo The browser will open automatically when the server is ready.
echo Keep this window open while using the site. Close it to stop the server.
echo.
call npm.cmd run dev -- --host 127.0.0.1 --port 5173 --open "/"

echo.
echo The server has stopped.
pause
endlocal
