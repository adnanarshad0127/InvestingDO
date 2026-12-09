@echo off
setlocal EnableExtensions
title Import broker offers
cd /d "%~dp0"
call "%~dp0_env.bat"
echo.
echo Fills the Bonuses page and each broker's review page with the offers read from the brokers' own websites,
echo then starts the site again. Each offer shows the date it was checked and a link to the page it came from.
echo.
echo It is safe to run more than once. The order you set, anything you hid in /admin/bonuses, your referral
echo links and your own text are never changed, and nothing is deleted.
echo.
if not exist "%VENV_PY%" (
  echo The site has not been set up yet. Double-click start-site.bat first, then run this again.
  pause
  exit /b 1
)
echo Stopping the site for a moment (this also clears the website's saved copy of the offers)...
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
"%VENV_PY%" -m app.scripts.import_bonuses
set "RC=%ERRORLEVEL%"
popd

:restart
echo.
echo Starting the site again...
call "%~dp0start-site.bat"
exit /b %RC%
