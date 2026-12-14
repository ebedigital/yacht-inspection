@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0apply-nauti-and-compact.ps1"
if errorlevel 1 (echo Update failed. Review error above.) else (echo Completed. Open Monthly in Live Server and test before pushing.)
pause
