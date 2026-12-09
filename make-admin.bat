@echo off
setlocal EnableExtensions
cd /d "%~dp0"
call "%~dp0_env.bat"
echo.
echo Make a member into an administrator.
echo They must already have signed up on the website with this email.
echo.
set "EMAIL="
set /p "EMAIL=Email address: "
set "EMAIL=%EMAIL:"=%"
if "%EMAIL%"=="" (
  echo No email entered.
  pause
  exit /b 1
)
pushd backend
"%VENV_PY%" -m app.scripts.make_admin "%EMAIL%"
popd
pause
