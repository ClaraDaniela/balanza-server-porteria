@echo off
REM ========================================
REM  SERVIDOR DE BALANZA - PORTERIA
REM  Inicio automatico configurado
REM ========================================

REM Cambiar al directorio donde esta el script
cd /d "%~dp0"

REM Verificar Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
    msg * "ERROR: Node.js no esta instalado. Contactar a TI."
    exit
)

REM Verificar dependencias
if not exist "node_modules\" (
    echo Instalando dependencias por primera vez...
    call npm install --silent
)

REM Crear log de inicio
echo [%date% %time%] Servidor iniciado >> servidor.log

REM Iniciar servidor (la ventana permanecera abierta pero minimizada)
start /min "Servidor Balanza Porteria" cmd /c "node balanza-server.js && pause"

REM Este script se cierra automaticamente
exit
