@echo off
chcp 65001 >nul
cd /d "%~dp0"

where node >nul 2>&1
if %errorlevel% neq 0 (
  echo [HKTVault] Chua tim thay Node.js / Node.js is not installed.
  echo Vui long tai va cai dat Node.js LTS tai: https://nodejs.org
  echo.
  pause
  exit /b 1
)

echo [HKTVault] Dang khoi dong Web Studio...
node bin\hktvault.mjs
if %errorlevel% neq 0 (
  echo.
  echo [HKTVault] Da dung voi ma loi %errorlevel%.
  pause
)
