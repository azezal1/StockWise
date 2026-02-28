@echo off
echo ========================================
echo StockWise Installation Script
echo ========================================
echo.

echo Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo Node.js found!
node --version
echo.

echo Installing dependencies...
call npm install

if errorlevel 1 (
    echo.
    echo ERROR: Installation failed!
    echo Please check your internet connection and try again.
    pause
    exit /b 1
)

echo.
echo ========================================
echo Installation Complete!
echo ========================================
echo.
echo To start StockWise, run: npm run dev
echo.
echo Quick Start:
echo 1. Run: npm run dev
echo 2. Open browser to: http://localhost:5173
echo 3. Import sample-data.csv to get started
echo.
pause
