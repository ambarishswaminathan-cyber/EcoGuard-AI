@echo off
setlocal
cd /d "%~dp0"
echo ==========================================
echo          EcoGuard AI - Setup and Run
echo ==========================================
where py >nul 2>nul
if errorlevel 1 (
  echo Python launcher not found. Install Python 3.10 or newer.
  pause
  exit /b 1
)
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js not found. Install Node.js 20 or newer.
  pause
  exit /b 1
)
if not exist "backend\.venv\Scripts\python.exe" (
  echo Creating Python environment...
  py -3 -m venv backend\.venv
)
echo Installing backend requirements...
call backend\.venv\Scripts\python.exe -m pip install --upgrade pip
call backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
if errorlevel 1 goto failed
if not exist "frontend\node_modules" (
  echo Installing frontend packages. This may take a few minutes...
  pushd frontend
  call npm install
  if errorlevel 1 (popd & goto failed)
  popd
)
start "EcoGuard AI Backend" cmd /k "cd /d ""%~dp0backend"" && .venv\Scripts\python.exe run.py"
start "EcoGuard AI Frontend" cmd /k "cd /d ""%~dp0frontend"" && npm run dev"
timeout /t 5 /nobreak >nul
start "" http://127.0.0.1:5173
exit /b 0
:failed
echo Setup failed. Review the error above and check your internet connection.
pause
exit /b 1
