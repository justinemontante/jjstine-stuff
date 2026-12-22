#!/usr/bin/env node
/**
 * Parallel AMD Radeon GPU Renderer (Node.js) for The Three Sisters
 * - Uses Playwright (if installed) or falls back to local Chrome/Edge via native CDP WebSocket (Node 22+).
 * - Multiple workers (tabs) share 1 D3D11 GPU browser process. Default: 3 workers.
 * - Override workers:  set WORKERS=4 && node run.js   (or: node run.js 4)
 * - Resume-friendly: skips existing frames in frames/.
 * - Encodes MP4 via FFmpeg h264_amf (falls back to libx264).
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn, execSync } = require('child_process');
const { pathToFileURL } = require('url');

const HERE = __dirname;
const HTML = path.join(HERE, 'PREVIEW_STUDIO.html');
const AUDIO = fs.existsSync(path.join(HERE, 'audio_mixed.mp3'))
  ? path.join(HERE, 'audio_mixed.mp3')
  : path.join(HERE, 'audio.mp3');
const FRAMES_DIR = path.join(HERE, 'frames');
const OUT_MP4 = path.join(HERE, 'three_sisters_final.mp4');
const FPS = 30;

const argWorkers = parseInt(process.argv[2] || process.env.WORKERS || '3', 10);
const WORKERS = Number.isFinite(argWorkers) && argWorkers >= 1 ? Math.min(argWorkers, 8) : 3;

const GPU_ARGS = [
  '--headless=new',
  '--use-gl=angle',
  '--use-angle=d3d11',
  '--ignore-gpu-blocklist',
  '--enable-webgl',
  '--enable-unsafe-webgl',
  '--no-sandbox',
  '--disable-dev-shm-usage',
  '--mute-audio',
];

function findLocalBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    path.join(process.env.LOCALAPPDATA || '', 'Google\\Chrome\\Application\\chrome.exe'),
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function framePath(f) {
  return path.join(FRAMES_DIR, `f_${String(f).padStart(5, '0')}.jpg`);
}

function frameDone(f) {
  const fp = framePath(f);
  try {
    return fs.existsSync(fp) && fs.statSync(fp).size > 2000;
  } catch {
    return false;
  }
}

function saveDataUrl(f, dataUrl) {
  const b64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
  fs.writeFileSync(framePath(f), Buffer.from(b64, 'base64'));
}

async function renderWithPlaywright(playwright) {
  const browser = await playwright.chromium.launch({
    headless: true,
    args: GPU_ARGS,
  });
  const htmlUrl = pathToFileURL(HTML).href;
  console.log(`[Playwright] Launching ${WORKERS} worker tabs on D3D11 GPU...`);

  const pages = [];
  for (let i = 0; i < WORKERS; i++) {
    const page = await browser.newPage({ viewport: { width: 1100, height: 1350 } });
    await page.goto(htmlUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction(() => window.__READY__ === true, null, { timeout: 60000 });
    pages.push(page);
  }

  const total = await pages[0].evaluate(() => window.__TOTAL_FRAMES__);
  const queue = [];
  for (let f = 0; f < total; f++) {
    if (!frameDone(f)) queue.push(f);
  }
  console.log(`Total frames: ${total} (${(total / FPS).toFixed(1)}s @ ${FPS}fps) | Remaining: ${queue.length}`);

  let nextIdx = 0;
  let rendered = 0;
  const skipped = total - queue.length;
  const t0 = Date.now();

  await Promise.all(pages.map(async (page, wid) => {
    while (true) {
      const idx = nextIdx++;
      if (idx >= queue.length) break;
      const f = queue[idx];
      const dataUrl = await page.evaluate((frame) => {
        window.__SET_FRAME__(frame);
        return document.getElementById('out').toDataURL('image/jpeg', 0.92);
      }, f);
      saveDataUrl(f, dataUrl);
      rendered++;
      if (rendered % 60 === 0 || rendered === queue.length) {
        const el = (Date.now() - t0) / 1000;
        const rate = rendered / Math.max(0.01, el);
        const eta = (queue.length - rendered) / Math.max(0.01, rate);
        console.log(`  [W${wid + 1}] ${skipped + rendered}/${total} (${rate.toFixed(1)} fps, ETA ${Math.round(eta)}s)`);
      }
    }
  }));

  await browser.close();
}

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

function httpPutJson(url) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const req = http.request({
      hostname: u.hostname,
      port: u.port,
      path: u.pathname + u.search,
      method: 'PUT',
    }, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 0;
    this.pending = new Map();
  }
  connect() {
    return new Promise((resolve, reject) => {
      if (typeof WebSocket === 'undefined') {
        return reject(new Error('Native WebSocket requires Node.js 22+ or install playwright: npm i playwright'));
      }
      this.ws = new WebSocket(this.wsUrl);
      this.ws.addEventListener('open', () => resolve());
      this.ws.addEventListener('error', (e) => reject(e.error || new Error('CDP WebSocket error')));
      this.ws.addEventListener('message', (ev) => {
        const msg = JSON.parse(String(ev.data));
        if (msg.id && this.pending.has(msg.id)) {
          const { res, rej } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) rej(new Error(msg.error.message || JSON.stringify(msg.error)));
          else res(msg.result);
        }
      });
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (r.exceptionDetails) {
      throw new Error(r.exceptionDetails.text || 'JS evaluation error');
    }
    return r.result ? r.result.value : undefined;
  }
  close() {
    try { this.ws.close(); } catch {}
  }
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function renderWithNativeCDP(browserExe) {
  const port = 9222 + Math.floor(Math.random() * 500);
  const userDataDir = path.join(HERE, '.chrome_profile_tmp');
  fs.mkdirSync(userDataDir, { recursive: true });

  console.log(`[Native CDP] Launching ${path.basename(browserExe)} with ${WORKERS} workers on D3D11 GPU...`);
  const proc = spawn(browserExe, [
    ...GPU_ARGS,
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    '--window-size=1100,1350',
    'about:blank',
  ], { stdio: 'ignore' });

  let ready = false;
  for (let i = 0; i < 40; i++) {
    try {
      await httpGetJson(`http://127.0.0.1:${port}/json/version`);
      ready = true;
      break;
    } catch {
      await sleep(250);
    }
  }
  if (!ready) {
    proc.kill();
    throw new Error('Could not connect to Chrome/Edge debugging port.');
  }

  const htmlUrl = pathToFileURL(HTML).href;
  const clients = [];
  try {
    for (let i = 0; i < WORKERS; i++) {
      const target = await httpPutJson(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(htmlUrl)}`);
      const c = new CDPClient(target.webSocketDebuggerUrl);
      await c.connect();
      await c.send('Runtime.enable');
      for (let t = 0; t < 240; t++) {
        const isReady = await c.eval('window.__READY__ === true').catch(() => false);
        if (isReady) break;
        await sleep(250);
      }
      const ok = await c.eval('window.__READY__ === true');
      if (!ok) throw new Error(`Worker ${i + 1} timed out waiting for window.__READY__`);
      clients.push(c);
    }

    const total = await clients[0].eval('window.__TOTAL_FRAMES__');
    const queue = [];
    for (let f = 0; f < total; f++) {
      if (!frameDone(f)) queue.push(f);
    }
    console.log(`Total frames: ${total} (${(total / FPS).toFixed(1)}s @ ${FPS}fps) | Remaining: ${queue.length}`);

    let nextIdx = 0;
    let rendered = 0;
    const skipped = total - queue.length;
    const t0 = Date.now();

    await Promise.all(clients.map(async (c, wid) => {
      while (true) {
        const idx = nextIdx++;
        if (idx >= queue.length) break;
        const f = queue[idx];
        const dataUrl = await c.eval(`(() => { window.__SET_FRAME__(${f}); return document.getElementById('out').toDataURL('image/jpeg', 0.92); })()`);
        saveDataUrl(f, dataUrl);
        rendered++;
        if (rendered % 60 === 0 || rendered === queue.length) {
          const el = (Date.now() - t0) / 1000;
          const rate = rendered / Math.max(0.01, el);
          const eta = (queue.length - rendered) / Math.max(0.01, rate);
          console.log(`  [W${wid + 1}] ${skipped + rendered}/${total} (${rate.toFixed(1)} fps, ETA ${Math.round(eta)}s)`);
        }
      }
    }));
  } finally {
    for (const c of clients) c.close();
    proc.kill();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
}

function encodeMp4() {
  const inputPattern = path.join(FRAMES_DIR, 'f_%05d.jpg');
  const amfCmd = [
    '-y', '-framerate', String(FPS), '-i', inputPattern, '-i', AUDIO,
    '-map', '0:v:0', '-map', '1:a:0',
    '-c:v', 'h264_amf', '-quality', 'speed', '-rc', 'cqp', '-qp_i', '20', '-qp_p', '22',
    '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest',
    OUT_MP4,
  ];
  const cpuCmd = [
    '-y', '-framerate', String(FPS), '-i', inputPattern, '-i', AUDIO,
    '-map', '0:v:0', '-map', '1:a:0',
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20',
    '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest',
    OUT_MP4,
  ];

  console.log('Encoding MP4 with AMD Radeon GPU (h264_amf)...');
  let res = require('child_process').spawnSync('ffmpeg', amfCmd, { stdio: 'inherit' });
  if (res.status !== 0) {
    console.log('h264_amf unavailable; falling back to libx264 veryfast...');
    res = require('child_process').spawnSync('ffmpeg', cpuCmd, { stdio: 'inherit' });
    if (res.status !== 0) {
      throw new Error('FFmpeg encoding failed. Make sure ffmpeg is installed and in PATH.');
    }
  }
  console.log(`DONE! Saved: ${OUT_MP4}`);
}

async function main() {
  fs.mkdirSync(FRAMES_DIR, { recursive: true });
  try {
    execSync('ffmpeg -version', { stdio: 'ignore' });
  } catch {
    console.error('ERROR: ffmpeg not found in PATH! Install FFmpeg first.');
    process.exit(1);
  }

  let pw = null;
  try {
    pw = require('playwright');
  } catch {
    try { pw = require('playwright-core'); } catch {}
  }

  if (pw) {
    await renderWithPlaywright(pw);
  } else {
    const exe = findLocalBrowser();
    if (!exe) {
      console.error('Chrome/Edge not found and Playwright not installed.');
      console.error('Run: npm install playwright && npx playwright install chromium');
      process.exit(1);
    }
    await renderWithNativeCDP(exe);
  }
  encodeMp4();
}

main().catch((err) => {
  console.error('Render failed:', err && err.message ? err.message : err);
  process.exit(1);
});
