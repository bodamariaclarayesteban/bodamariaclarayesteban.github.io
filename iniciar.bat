@echo off
chcp 65001 >nul
echo.
echo  Pagina disponible en:
echo    - Esta computadora:  http://localhost:3000
echo    - Celular (misma red WiFi):
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do (
  for /f "tokens=* delims= " %%b in ("%%a") do echo        http://%%b:3000
)
echo.
echo  Si el celular no abre la pagina, permite "Python" en el Firewall de Windows
echo  (redes privadas) cuando aparezca el aviso.
echo  Cierra esta ventana para detener el servidor.
echo.
start "" http://localhost:3000
python -I -m http.server 3000 --bind 0.0.0.0 --directory "%~dp0."
pause
