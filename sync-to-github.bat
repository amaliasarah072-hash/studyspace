@echo off
title Push StudySpace ke GitHub Pages
echo ========================================================
echo   StudySpace - Sinkronisasi Revisi Terbaru ke GitHub
echo ========================================================
echo.
echo Sedang mengirim revisi terbaru ke https://github.com/amaliasarah072-hash/studyspace.git ...
echo.

"%LOCALAPPDATA%\Programs\Git\cmd\git.exe" push -f origin main

echo.
if %ERRORLEVEL% EQU 0 (
    echo [SUKSES] Semua revisi terbaru berhasil di-upload ke GitHub Pages!
    echo Website kamu di https://amaliasarah072-hash.github.io/studyspace/ akan terupdate dalam 1-2 menit.
) else (
    echo [INFO] Jika diminta login, kamu bisa login akun GitHub atau mengupload file langsung di web GitHub:
    echo https://github.com/amaliasarah072-hash/studyspace/upload/main
)
echo.
pause

