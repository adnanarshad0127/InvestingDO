@echo off
setlocal EnableExtensions
cd /d "%~dp0"
call "%~dp0_env.bat"
if not exist "%VENV_PY%" (
  echo Run start-site.bat once first, so the Python environment exists.
  pause
  exit /b 1
)
echo === Backend tests ===
pushd backend
"%VENV_PY%" -m pytest -q
set "BACK=%errorlevel%"
popd
echo.
echo === Website: type check, lint and colour contrast ===
pushd frontend
call npm run typecheck
set "TYPE=%errorlevel%"
call npm run lint
set "LINT=%errorlevel%"
call npm run check:contrast
set "CONTRAST=%errorlevel%"
popd
echo.
if "%BACK%%TYPE%%LINT%%CONTRAST%"=="0000" (echo ALL CHECKS PASSED) else (echo SOMETHING FAILED - scroll up to see what)
pause
