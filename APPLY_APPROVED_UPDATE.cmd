@echo off
cd /d "%~dp0"
echo Combined Yachting - Approved Mobile Menu, Numbering, Ho'okipa Reset
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0apply-approved-update.ps1"
echo.
pause
