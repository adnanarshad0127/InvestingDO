@echo off
setlocal EnableExtensions
set "SITE_ROOT=%~dp0"
echo Stopping the website and the backend...
rem Windows 11 keeps each black window inside Windows Terminal, so they can no longer be found by their title.
rem Instead stop the Python and Node programs that run from THIS project folder (the website's Node and the backend's
rem Python in backend\.venv). Nothing else is touched.
powershell -NoProfile -ExecutionPolicy Bypass -Command "$r=$env:SITE_ROOT.TrimEnd('\'); Get-CimInstance Win32_Process | Where-Object { ($_.Name -eq 'node.exe' -or $_.Name -eq 'python.exe') -and ( ($_.CommandLine -and $_.CommandLine.IndexOf($r,[StringComparison]::OrdinalIgnoreCase) -ge 0) -or ($_.ExecutablePath -and $_.ExecutablePath.IndexOf($r,[StringComparison]::OrdinalIgnoreCase) -ge 0) ) } | ForEach-Object { & taskkill /F /T /PID $_.ProcessId | Out-Null }" >nul 2>nul
rem Older Windows versions: close by window title as well.
taskkill /F /T /FI "WINDOWTITLE eq Site backend*" >nul 2>nul
taskkill /F /T /FI "WINDOWTITLE eq Site website*" >nul 2>nul
timeout /t 2 /nobreak >nul
rem The website keeps a saved copy of the broker list for up to an hour. Remove that saved copy
rem (only the copy, never your data) so the next start shows what is in the database right now.
if exist "%SITE_ROOT%frontend\.next\dev\cache\fetch-cache" rmdir /s /q "%SITE_ROOT%frontend\.next\dev\cache\fetch-cache"
if exist "%SITE_ROOT%frontend\.next\cache\fetch-cache" rmdir /s /q "%SITE_ROOT%frontend\.next\cache\fetch-cache"
rem Same for resized pictures: the website keeps resized copies of the photos for hours, so a replaced picture could keep showing the old one.
if exist "%SITE_ROOT%frontend\.next\dev\cache\images" rmdir /s /q "%SITE_ROOT%frontend\.next\dev\cache\images"
if exist "%SITE_ROOT%frontend\.next\cache\images" rmdir /s /q "%SITE_ROOT%frontend\.next\cache\images"
echo Done. If a black window is still open, just close it.
echo The database keeps running in Docker and keeps your data. Nothing was deleted.
if /i not "%~1"=="quiet" pause
