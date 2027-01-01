@echo off
rem Bam dup de cai va chay may chu K-Noi tren Windows. Lan dau can mang, mat vai phut.
cd /d "%~dp0"
title K-Noi - may chu

netstat -ano | findstr ":8000 " | findstr "LISTENING" >nul
if not errorlevel 1 (
  echo May chu cu van dang chay. Dong cua so den cu truoc, roi bam dup lai tep nay.
  pause
  exit /b 1
)
if exist ".venv\Scripts\python.exe" goto caithuvien

call :timpython
if defined PY goto taomoitruong
echo May chua co Python 3.11 tro len. Dang tai ban 3.12...
winget install -e --id Python.Python.3.12 --scope user --accept-package-agreements --accept-source-agreements
call :timpython
if defined PY goto taomoitruong
echo.
echo Chua cai duoc Python tu dong. Trang tai Python se mo ra.
echo Cai xong nho tich o "Add python.exe to PATH", roi bam dup lai tep nay.
start "" https://www.python.org/downloads/windows/
pause
exit /b 1

:taomoitruong
echo Dang chuan bi...
%PY% -m venv .venv
if errorlevel 1 goto loi

:caithuvien
echo Dang cai thu vien...
".venv\Scripts\python.exe" -m pip install --disable-pip-version-check -q -r requirements.txt
if errorlevel 1 goto loi
if not exist ".env" copy env.example .env >nul
echo.
echo Giao dien:  http://localhost:8000
echo Thu API:    http://localhost:8000/docs
echo Dung may chu: bam Ctrl+C hoac dong cua so nay.
echo.
start "" /min cmd /c "timeout /t 5 /nobreak >nul & start http://localhost:8000/docs"
".venv\Scripts\python.exe" -m uvicorn knoi.api:app --env-file .env --reload --reload-dir knoi
pause
exit /b

:loi
echo.
echo Co loi. Chup man hinh cua so nay gui lai de kiem tra.
pause
exit /b 1

:timpython
set "PY="
py -3 -c "import sys; assert sys.version_info[:2] >= (3, 11)" >nul 2>&1
if not errorlevel 1 set "PY=py -3"
if defined PY exit /b
python -c "import sys; assert sys.version_info[:2] >= (3, 11)" >nul 2>&1
if not errorlevel 1 set "PY=python"
if defined PY exit /b
if exist "%LOCALAPPDATA%\Programs\Python\Python312\python.exe" set PY="%LOCALAPPDATA%\Programs\Python\Python312\python.exe"
exit /b
