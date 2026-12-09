@echo off
setlocal EnableExtensions
cd /d "%~dp0"
call "%~dp0_env.bat"
pushd backend
"%VENV_PY%" -m app.scripts.sync_leads_sheet
popd
pause
