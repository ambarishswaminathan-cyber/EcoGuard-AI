@echo off
cd /d "%~dp0backend"
if not exist ".venv\Scripts\python.exe" (
  echo Run START_ECOGUARD.bat first to install dependencies.
  pause
  exit /b 1
)
.venv\Scripts\python.exe run.py
pause
