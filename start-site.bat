@echo off
setlocal EnableExtensions
title Site launcher
cd /d "%~dp0"
echo.
echo ==============================================
echo   Starting the website
echo ==============================================
echo.

rem ---- 1. Python and Node must be installed ----
set "PY="
where py >nul 2>nul && set "PY=py -3"
if not defined PY where python >nul 2>nul && set "PY=python"
if not defined PY (
  echo [!] Python is not installed. Get Python 3.12 or newer from https://www.python.org/downloads/
  echo     During setup tick "Add python.exe to PATH", then run this file again.
  goto :fail
)
%PY% --version >nul 2>nul
if errorlevel 1 (
  echo [!] Python did not start. Install Python 3.12 or newer from https://www.python.org/downloads/ and run this file again.
  goto :fail
)
where node >nul 2>nul
if errorlevel 1 (
  echo [!] Node.js is not installed. Get the LTS version from https://nodejs.org then run this file again.
  goto :fail
)

rem ---- 2. Backend: Python environment and packages ----
if not exist "backend\.venv\Scripts\python.exe" (
  echo Creating the Python environment. First time only, this takes a minute...
  %PY% -m venv "backend\.venv"
  if errorlevel 1 goto :fail
)
echo Checking the backend packages...
"backend\.venv\Scripts\python.exe" -m pip install -r "backend\requirements.txt" -q --disable-pip-version-check
if errorlevel 1 goto :fail

if not exist "backend\.env" (
  copy /y "backend\.env.example" "backend\.env" >nul
  echo Created backend\.env from the example. Add your API keys there when you have them.
)

rem ---- 3. Database ----
call "%~dp0_env.bat"
if "%DB_MODE%"=="sqlite" goto :usesqlite
echo Starting the database with Docker...
docker compose up -d db
if errorlevel 1 goto :fail
set /a TRIES=0
:waitdb
docker compose exec -T db pg_isready -U site -d site >nul 2>nul
if not errorlevel 1 goto :dbready
set /a TRIES+=1
if %TRIES% GEQ 40 goto :dbfail
timeout /t 2 /nobreak >nul
goto :waitdb
:dbfail
echo [!] The database did not become ready. Open Docker Desktop and check that it is running.
goto :fail
:usesqlite
echo Docker was not found or is not running, so the site will keep its data in the file backend\site.db
:dbready

rem ---- 4. Create or update the tables, add the sample content if the site is empty ----
pushd backend
".venv\Scripts\python.exe" -m alembic upgrade head
if errorlevel 1 (
  popd
  goto :fail
)
".venv\Scripts\python.exe" -m app.db.seed
popd

rem ---- 5. Website packages ----
if not exist "frontend\node_modules" (
  echo Installing the website packages. First time only, this takes a few minutes...
  pushd frontend
  call npm install
  if errorlevel 1 (
    popd
    goto :fail
  )
  popd
)

rem ---- 6. Start both programs, each in its own window ----
start "Site backend" /D "%~dp0backend" cmd /k ".venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000"
start "Site website" /D "%~dp0frontend" cmd /k "npm run dev"

echo.
echo Both programs are starting in their own windows. Keep those windows open while you use the site.
echo Opening the website in your browser in a few seconds...
timeout /t 10 /nobreak >nul
start "" "http://localhost:3000"
echo.
echo   Website : http://localhost:3000
echo   Admin   : http://localhost:3000/admin   ^(after you run make-admin.bat^)
echo   API docs: http://127.0.0.1:8000/docs
echo.
echo To stop everything, run stop-site.bat or close the two black windows.
pause
exit /b 0

:fail
echo.
echo Something went wrong. Read the message above, fix it, and run this file again.
pause
exit /b 1
