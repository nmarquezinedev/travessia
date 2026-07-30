@echo off
setlocal

cd /d "%~dp0"
title Hub de Links da Nicole

echo.
echo ==========================================
echo   Hub de Links da Nicole - Ambiente local
echo ==========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERRO] O Node.js nao foi encontrado.
  echo Instale o Node.js 20 ou superior e tente novamente.
  echo.
  pause
  exit /b 1
)

if not exist "package.json" (
  echo [ERRO] O arquivo package.json nao foi encontrado.
  echo Execute este arquivo dentro da pasta do projeto.
  echo.
  pause
  exit /b 1
)

if not exist ".env.local" (
  echo [AVISO] O arquivo .env.local nao existe.
  echo A pagina abrira com dados demonstrativos, mas login, banco,
  echo uploads e analytics nao funcionarao ate configurar o Supabase.
  echo Consulte o arquivo .env.example.
  echo.
)

if not exist "node_modules\" (
  echo [INFO] Instalando as dependencias pela primeira vez...
  call npm.cmd install
  if errorlevel 1 (
    echo.
    echo [ERRO] Nao foi possivel instalar as dependencias.
    pause
    exit /b 1
  )
  echo.
)

echo [INFO] Aplicacao disponivel em:
echo        http://localhost:3000
echo.
echo Para encerrar, pressione Ctrl+C.
echo.

start "" powershell.exe -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 3; Start-Process 'http://localhost:3000'"
call npm.cmd run dev

if errorlevel 1 (
  echo.
  echo [ERRO] O servidor foi encerrado com erro.
  pause
  exit /b 1
)

endlocal
