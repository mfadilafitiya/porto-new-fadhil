@echo off
title Sinkronisasi Portofolio Fullstack ke D:\Porto-Fadhil
echo ===================================================================
echo [1/2] Memberikan izin tulis (Full Control) ke D:\Porto-Fadhil...
echo ===================================================================
icacls "D:\Porto-Fadhil" /grant "%USERNAME%:(OI)(CI)F" /T
icacls "D:\Porto-Fadhil" /grant "Users:(OI)(CI)F" /T

echo.
echo ===================================================================
echo [2/2] Menyalin file portofolio Fullstack baru ke D:\Porto-Fadhil...
echo ===================================================================
copy /Y "%~dp0..\index.html" "D:\Porto-Fadhil\index.html"
copy /Y "%~dp0..\portfolio.html" "D:\Porto-Fadhil\portfolio.html"
copy /Y "%~dp0..\contact.html" "D:\Porto-Fadhil\contact.html"
xcopy /E /I /Y "%~dp0..\assets" "D:\Porto-Fadhil\assets"

echo.
echo ===================================================================
echo [BERHASIL] Seluruh file portofolio Fullstack di D:\Porto-Fadhil telah diperbarui!
echo Silakan buka D:\Porto-Fadhil\index.html di browser Anda.
echo ===================================================================
pause
