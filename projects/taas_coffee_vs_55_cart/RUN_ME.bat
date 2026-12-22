@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo ========================================================
echo  ALTA COFFEE P120 vs Carlo P55 Cart (1080x1920 @ 60fps)
echo  GPU Render Kit
echo ========================================================

if not exist "frames" mkdir "frames"

where python >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Python is not installed or not in PATH.
  pause
  exit /b 1
)

echo [1/2] Rendering PNG frames with headless Chromium (ANGLE D3D11)...
python render.py
if errorlevel 1 (
  echo [ERROR] Frame render failed.
  pause
  exit /b 1
)

echo [2/2] Encoding MP4 with FFmpeg (h264_amf with libx264 fallback)...
ffmpeg -y -framerate 60 -i "frames\frame_%%05d.png" -i "audio\narration.mp3" ^
  -c:v h264_amf -quality balanced -rc cbr -b:v 12M -pix_fmt yuv420p ^
  -c:a aac -b:a 192k -shortest "ALTA_Coffee_vs_55_Cart_1080x1920_60fps.mp4"

if errorlevel 1 (
  echo [WARN] h264_amf unavailable or failed. Falling back to libx264...
  ffmpeg -y -framerate 60 -i "frames\frame_%%05d.png" -i "audio\narration.mp3" ^
    -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p ^
    -c:a aac -b:a 192k -shortest "ALTA_Coffee_vs_55_Cart_1080x1920_60fps.mp4"
)

echo [DONE] Output saved to ALTA_Coffee_vs_55_Cart_1080x1920_60fps.mp4
pause
