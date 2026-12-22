#!/usr/bin/env python3
"""
Fast hardware-accelerated GPU renderer for The Three Sisters (AMD Radeon D3D11 + h264_amf!).
Resumes cleanly from existing frames in frames/. Falls back to libx264 if h264_amf fails.
Requires: pip install playwright && playwright install chromium  (OR uses local Chrome!)
"""
import base64, json, os, pathlib, subprocess, sys, time

HERE = pathlib.Path(__file__).resolve().parent
HTML = HERE / "PREVIEW_STUDIO.html"
AUDIO = (HERE / "audio_mixed.mp3") if (HERE / "audio_mixed.mp3").exists() else (HERE / "audio.mp3")
FRAMES_DIR = HERE / "frames"
OUT_MP4 = HERE / "three_sisters_final.mp4"
FPS = 30

def render_with_playwright():
    from playwright.sync_api import sync_playwright
    FRAMES_DIR.mkdir(exist_ok=True)
    with sync_playwright() as p:
        # Force Direct3D11 hardware GPU (AMD Radeon!) — NO slow SwiftShader CPU fallback!
        browser = p.chromium.launch(
            headless=True,
            args=[
                "--headless=new",
                "--use-gl=angle",
                "--use-angle=d3d11",
                "--ignore-gpu-blocklist",
                "--enable-webgl",
                "--enable-unsafe-webgl",
                "--no-sandbox",
            ],
        )
        page = browser.new_page(viewport={"width": 1100, "height": 1350})
        page.goto(HTML.as_uri(), wait_until="domcontentloaded", timeout=30000)
        page.wait_for_function("window.__READY__ === true", timeout=30000)
        total = int(page.evaluate("window.__TOTAL_FRAMES__"))
        print(f"GPU Ready! Rendering {total} frames ({total/FPS:.1f}s @ {FPS}fps)...")
        t0 = time.time()
        rendered = 0
        for f in range(total):
            fp = FRAMES_DIR / f"f_{f:05d}.jpg"
            if fp.exists() and fp.stat().st_size > 2000:
                continue
            data_url = page.evaluate(f"""() => {{
                window.__SET_FRAME__({f});
                return document.getElementById('out').toDataURL('image/jpeg', 0.92);
            }}""")
            raw = base64.b64decode(data_url.split(",", 1)[1])
            fp.write_bytes(raw)
            rendered += 1
            if rendered % 60 == 0 or f == total - 1:
                el = time.time() - t0
                rate = rendered / max(0.01, el)
                eta = (total - f - 1) / max(0.01, rate)
                print(f"  frame {f+1}/{total} ({rate:.1f} fps, ETA {eta:.0f}s)")
        browser.close()
    return total

def encode_mp4():
    cmd_amf = [
        "ffmpeg", "-y",
        "-framerate", str(FPS),
        "-i", str(FRAMES_DIR / "f_%05d.jpg"),
        "-i", str(AUDIO),
        "-map", "0:v:0", "-map", "1:a:0",
        "-c:v", "h264_amf", "-quality", "speed", "-rc", "cqp", "-qp_i", "20", "-qp_p", "22",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-shortest",
        str(OUT_MP4),
    ]
    print("Encoding with AMD Radeon GPU (h264_amf)...")
    r = subprocess.run(cmd_amf)
    if r.returncode != 0:
        print("h264_amf unavailable; falling back to libx264 veryfast...")
        cmd_cpu = [
            "ffmpeg", "-y",
            "-framerate", str(FPS),
            "-i", str(FRAMES_DIR / "f_%05d.jpg"),
            "-i", str(AUDIO),
            "-map", "0:v:0", "-map", "1:a:0",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
            "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k", "-shortest",
            str(OUT_MP4),
        ]
        subprocess.run(cmd_cpu, check=True)
    print(f"DONE! Saved: {OUT_MP4}")

if __name__ == "__main__":
    try:
        import playwright  # noqa: F401
    except ImportError:
        print("Playwright not installed yet. Run:")
        print("  pip install playwright && playwright install chromium")
        sys.exit(1)
    render_with_playwright()
    encode_mp4()
