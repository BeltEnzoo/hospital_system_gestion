@echo off
REM Exportar base completa desde tu PC (Windows) para llevarla al hospital
REM Requiere pg_dump en el PATH (viene con PostgreSQL)
REM
REM Uso:
REM   deploy\export-db-windows.bat
REM
REM Opcional: setear variables antes:
REM   set PGHOST=localhost
REM   set PGPORT=5432
REM   set PGUSER=postgres
REM   set PGDATABASE=nombre_de_tu_base

setlocal
if "%PGHOST%"=="" set PGHOST=localhost
if "%PGPORT%"=="" set PGPORT=5432
if "%PGUSER%"=="" set PGUSER=postgres
if "%PGDATABASE%"=="" set PGDATABASE=hospital_db

set OUTDIR=%~dp0..\backups
if not exist "%OUTDIR%" mkdir "%OUTDIR%"

for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd-HHmm"') do set STAMP=%%i
set OUTFILE=%OUTDIR%\hospital_db_%STAMP%.dump

echo Exportando %PGDATABASE% desde %PGHOST%...
pg_dump -h %PGHOST% -p %PGPORT% -U %PGUSER% -d %PGDATABASE% -Fc -f "%OUTFILE%"
if errorlevel 1 (
  echo Fallo pg_dump. Revisá usuario, nombre de base y que PostgreSQL este en PATH.
  exit /b 1
)

echo.
echo Dump creado:
echo   %OUTFILE%
echo.
echo Copia ese archivo a la PC Lubuntu (USB / red / AnyDesk) e importa con:
echo   bash deploy/import-db.sh /ruta/hospital_db_....dump
echo.
endlocal
