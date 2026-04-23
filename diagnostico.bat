@echo off
title Diagnostico de Balanza
color 0B

echo ========================================
echo   DIAGNOSTICO DE BALANZA
echo ========================================
echo.
echo Este script detectara automaticamente:
echo  - Puertos serie disponibles
echo  - Adaptadores USB-RS232
echo  - Configuracion recomendada
echo.
pause

REM Verificar Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js no esta instalado
    echo Descargar desde: https://nodejs.org/
    pause
    exit
)

REM Instalar dependencias si no existen
if not exist "node_modules\" (
    echo Instalando dependencias...
    call npm install
    echo.
)

echo Ejecutando diagnostico...
echo.
node diagnostico.js

echo.
pause
