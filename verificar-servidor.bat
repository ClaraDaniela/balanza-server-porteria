@echo off
title Verificar Servidor de Balanza
color 0A

echo ========================================
echo   VERIFICACION DEL SERVIDOR
echo ========================================
echo.

REM Verificar si Node.js esta corriendo
tasklist /FI "IMAGENAME eq node.exe" 2>NUL | find /I /N "node.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo [OK] El servidor esta CORRIENDO
    echo.
    
    REM Obtener IP local
    for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do (
        set IP=%%a
        goto :ip_found
    )
    :ip_found
    
    echo Acceder desde cualquier PC:
    echo   http://%IP:~1%:3000
    echo   http://%IP:~1%:3000/peso
    echo.
    
    REM Intentar hacer una peticion local
    echo Probando conexion...
    curl -s http://localhost:3000/health >nul 2>&1
    if %ERRORLEVEL% == 0 (
        echo [OK] Servidor responde correctamente
    ) else (
        echo [AVISO] Servidor corriendo pero no responde
        echo         Esperar unos segundos mas
    )
) else (
    echo [ERROR] El servidor NO esta corriendo
    echo.
    echo Soluciones:
    echo  1. Ejecutar: iniciar-servidor-auto.bat
    echo  2. Reiniciar la computadora
    echo  3. Verificar que Node.js este instalado
)

echo.
echo ========================================
pause
