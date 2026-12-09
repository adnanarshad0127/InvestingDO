@echo off
setlocal EnableExtensions
title Import brokers
cd /d "%~dp0"
call "%~dp0_env.bat"
echo.
echo Adds the 16 real brokers and their offers to your site, refreshes the offers and the welcome lines you have not
echo edited yourself, then starts the site again.
echo It is safe to run more than once. Your own settings (referral links, partner flags, order)
echo are never changed and nothing is deleted. The 3 sample brokers are hidden, not removed.
echo.
if not exist "%VENV_PY%" (
  echo The site has not been set up yet. Double-click start-site.bat first, then run this again.
  pause
  exit /b 1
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
"%VENV_PY%" -m app.scripts.import_brokers %*
set "RC=%ERRORLEVEL%"
if not "%RC%"=="0" (
  popd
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
