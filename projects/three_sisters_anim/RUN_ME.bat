@echo off
title The Three Sisters - Node.js AMD Radeon GPU Renderer
cd /d "%~dp0"
echo [1/3] Checking Node.js and FFmpeg...
where node >nul 2>&1 || (echo ERROR: Node.js not found in PATH! & pause & exit /b 1)
where ffmpeg >nul 2>&1 || (echo ERROR: ffmpeg not found in PATH! & pause & exit /b 1)
echo [2/3] Running node run.js (3 parallel GPU workers, D3D11 AMD Radeon)...
node run.js 3
echo [3/3] Done! Check three_sisters_final.mp4
pause
