@echo off
setlocal

cd /d "%~dp0"

if not exist "package.json" (
  echo package.json wurde nicht gefunden.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installiere Abhaengigkeiten...
  call npm install
  if errorlevel 1 (
    echo Installation fehlgeschlagen.
    pause
    exit /b 1
  )
)

echo Starte LLM Research Flow Designer...
echo.
echo Die Anwendung ist gleich erreichbar unter:
echo http://127.0.0.1:5173/
echo.

start "" "http://127.0.0.1:5173/"
call npm run dev -- --host 127.0.0.1 --port 5173 --strictPort

endlocal
