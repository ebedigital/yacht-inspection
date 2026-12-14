@echo off
cd /d "%~dp0"
echo Combined Yachting - Move floating navigation into hamburger menu
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0apply-nav.ps1"
if errorlevel 1 (
  echo.
  echo ERROR: No files should be pushed until the problem is resolved.
)
echo.
pause
