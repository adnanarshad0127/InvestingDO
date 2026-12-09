@echo off
setlocal EnableExtensions
cd /d "%~dp0"
call "%~dp0_env.bat"
echo Making one small test call to each market-data provider. Keys are never printed.
echo.
pushd backend
"%VENV_PY%" -m app.scripts.check_market_data
popd
pause
