@echo off
rem Shared settings for the other .bat files. Not meant to be double-clicked.
set "ROOT=%~dp0"
set "VENV_PY=%ROOT%backend\.venv\Scripts\python.exe"
set "DB_MODE=docker"
where docker >nul 2>nul || set "DB_MODE=sqlite"
if "%DB_MODE%"=="docker" docker info >nul 2>nul || set "DB_MODE=sqlite"
rem Without Docker the site keeps its data in a single file: backend\site.db
if "%DB_MODE%"=="sqlite" set "DATABASE_URL=sqlite+aiosqlite:///./site.db"
