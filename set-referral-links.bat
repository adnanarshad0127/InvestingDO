@echo off
setlocal EnableExtensions
title Set referral links
cd /d "%~dp0"
call "%~dp0_env.bat"
echo.
echo Puts your referral links on the brokers, from the sheet referral-links.csv in this folder.
echo A link you already saved is never replaced (add the word replace after the file name to allow that).
echo You can also add links one by one in /admin/brokers on your site.
echo.
if not exist "%VENV_PY%" (
  echo The site has not been set up yet. Double-click start-site.bat first, then run this again.
  pause
  exit /b 1
)
set "FLAG="
if /i "%~1"=="replace" set "FLAG=--replace"
if not exist "referral-links.csv" (
  pushd backend
  "%VENV_PY%" -m alembic upgrade head
  "%VENV_PY%" -m app.scripts.set_referral_links "..\referral-links.csv" --template
  popd
  echo.
  echo Open referral-links.csv in Excel, paste your links, save it as CSV, then double-click this file again.
  pause
  exit /b 0
)
echo Stopping the site for a moment (this also clears the website's saved copy of the broker list)...
call "%~dp0stop-site.bat" quiet
if "%DB_MODE%"=="docker" docker compose up -d db >nul 2>nul
pushd backend
"%VENV_PY%" -m alembic upgrade head
if errorlevel 1 (
  echo.
  echo Something went wrong while preparing the database. Read the message above.
  popd
  set "RC=1"
  goto :restart
)
"%VENV_PY%" -m app.scripts.set_referral_links "..\referral-links.csv" %FLAG%
set "RC=%ERRORLEVEL%"
popd

:restart
echo.
echo Starting the site again...
call "%~dp0start-site.bat"
exit /b %RC%
