@echo off
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0register.ps1" -BraveOnly
pause

