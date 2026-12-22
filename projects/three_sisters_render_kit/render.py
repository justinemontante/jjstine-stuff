import http.server
import os
import socketserver
import threading
import time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.abspath(__file__))
WEB_DIR = os.path.join(ROOT, "web")
FRAMES_DIR = os.path.join(ROOT, "frames")
os.makedirs(FRAMES_DIR, exist_ok=True)


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=WEB_DIR, **kwargs)

    def log_message(self, format, *args):
        pass


def start_server():
    httpd = socketserver.TCPServer(("127.0.0.1", 0), QuietHandler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def main():
    httpd, port = start_server()
    url = f"http://127.0.0.1:{port}/index.html?render=1"
    print(f"Serving {WEB_DIR} at {url}")

    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True,
            args=[
                "--headless=new",
                "--use-gl=angle",
                "--use-angle=d3d11",
                "--ignore-gpu-blocklist",
                "--enable-webgl",
                "--disable-dev-shm-usage",
            ],
        )
        page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
        page.goto(url, wait_until="networkidle")
        page.wait_for_function("typeof window.__THREE_SISTERS_RENDER_FRAME__ === 'function'")

        total_frames = int(page.evaluate("window.__TOTAL_FRAMES__"))
        stage = page.locator("#stageBox")
        t0 = time.time()

        rendered = 0
        skipped = 0
        for i in range(total_frames):
            out_file = os.path.join(FRAMES_DIR, f"frame_{i:05d}.png")
            if os.path.exists(out_file) and os.path.getsize(out_file) > 1000:
                skipped += 1
                continue
            page.evaluate(f"window.__THREE_SISTERS_RENDER_FRAME__({i})")
            stage.screenshot(path=out_file)
            rendered += 1
            if (rendered % 120) == 0:
                elapsed = time.time() - t0
                print(f"Rendered {rendered} (skipped {skipped}) / {total_frames} in {elapsed:.1f}s")

        browser.close()
    httpd.shutdown()
    print(f"Complete: {rendered} rendered, {skipped} skipped, total {total_frames} frames.")


if __name__ == "__main__":
    main()
