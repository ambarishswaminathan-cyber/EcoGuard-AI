@echo off
cd /d "%~dp0frontend"
if not exist "node_modules" (
  echo Run START_ECOGUARD.bat first to install dependencies.
  pause
  exit /b 1
)
npm run dev
pause
