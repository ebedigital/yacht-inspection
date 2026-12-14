@echo off
cd /d "%~dp0"
echo.
echo Combined Yachting - No Node.js cloud save and PDF fix
echo Backups will be created automatically before any modification.
echo.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0apply-fix-no-node.ps1"
echo.
pause
