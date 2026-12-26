@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>&1
if errorlevel 1 (
    python -B serve.py %*
) else (
    py -3 -B serve.py %*
)
if errorlevel 1 (
    echo Python 3 is required for optional AI review.
    echo Open index.html for offline use without Python.
    pause
)
