@echo off
echo ========================================
echo Building Offline Curriculum Search APK
echo ========================================
echo.

echo Step 1: Installing dependencies...
call npm install
if errorlevel 1 (
    echo ERROR: npm install failed
    pause
    exit /b 1
)
echo.

echo Step 2: Checking EAS CLI...
call eas --version >nul 2>&1
if errorlevel 1 (
    echo EAS CLI not found. Installing...
    call npm install -g eas-cli
)
echo.

echo Step 3: Building APK...
echo This will take 10-15 minutes...
echo.
call eas build --platform android --profile preview --non-interactive
echo.

echo ========================================
echo Build Complete!
echo ========================================
echo.
echo Download your APK from the URL above
echo Then install it on your Android device
echo.
pause
