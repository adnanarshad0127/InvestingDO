@echo off
setlocal EnableExtensions
cd /d "%~dp0"
call "%~dp0_env.bat"
if not exist exports mkdir exports
pushd backend
"%VENV_PY%" -m app.scripts.export_leads "..\exports\leads-export.csv"
popd
echo.
echo The file is in the "exports" folder. It holds personal data: do not share it or put it online.
pause
