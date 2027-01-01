@echo off
rem build <folder>: makes hook.dll, launch.exe and camera.exe with the compiler of Visual Studio
set S=%~dp0
cd /d %1
for /f "delims=" %%i in ('"%ProgramFiles(x86)%\Microsoft Visual Studio\Installer\vswhere.exe" -latest -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath') do set V=%%i\VC\Auxiliary\Build
set PATH=%PATH%;%ProgramFiles(x86)%\Microsoft Visual Studio\Installer
call "%V%\vcvarsall.bat" x64_x86 >nul || exit /b 1
cl /nologo /O2 /MT /LD /D_CRT_SECURE_NO_WARNINGS /Fe:hook.dll "%S%hook.c" user32.lib ws2_32.lib advapi32.lib gdi32.lib || exit /b 1
cl /nologo /O2 /MT /D_CRT_SECURE_NO_WARNINGS /Fe:launch.exe "%S%launch.c" || exit /b 1
call "%V%\vcvarsall.bat" x64 >nul
cl /nologo /O2 /MT /D_CRT_SECURE_NO_WARNINGS /Fe:camera.exe "%S%camera.c" user32.lib gdi32.lib dwmapi.lib || exit /b 1
