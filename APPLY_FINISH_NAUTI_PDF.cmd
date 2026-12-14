@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0finish-nauti-pdf.ps1"
if errorlevel 1 (
 echo.
 echo FAILED - no changes were saved. Check the error message above.
) else (
 echo.
 echo SUCCESS - verify in Live Server before committing or pushing.
)
pause
