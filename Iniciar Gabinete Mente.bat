@echo off
title Servidor Gabinete Mente
echo.
echo ===================================================
echo     Iniciando Servidor de Gabinete Mente...
echo ===================================================
echo.
cd /d "%~dp0"
start /min python server.py
echo Esperando a que el servidor se configure...
timeout /t 2 >nul
echo Abriendo la aplicacion en tu navegador...
start http://localhost:8000
echo.
echo ¡Listo! Ya puedes usar la aplicacion en tu navegador.
echo (Para detener el servidor, cierra la ventana negra que se minimizo).
timeout /t 3 >nul
exit
