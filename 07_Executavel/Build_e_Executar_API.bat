@echo off
setlocal
cd /d "%~dp0..\05_Codigo_Fonte"
if not exist node_modules (
  echo Instalando dependencias...
  call npm install
  if errorlevel 1 exit /b 1
)
call npm run build
if errorlevel 1 exit /b 1
call npm start
