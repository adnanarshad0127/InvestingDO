@echo off
setlocal EnableExtensions
cd /d "%~dp0"
call "%~dp0_env.bat"
pushd backend
"%VENV_PY%" -m app.scripts.check_news
popd
pause
