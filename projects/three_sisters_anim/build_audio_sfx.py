#!/usr/bin/env python3
"""
Generate rich layered SFX + subtle tropical farm ambience mixed cleanly with narration (audio.mp3)
-> three_sisters_anim/audio_mixed.mp3 (44.1kHz stereo, normalized, ducked neatly under voice!)
Uses numpy + scipy + ffmpeg only (zero external downloads).
"""
import pathlib, subprocess, wave
import numpy as np
from scipy import signal

HERE = pathlib.Path(__file__).resolve().parent
VOICE_MP3 = HERE / "audio.mp3"
TMP_VOICE = HERE / "_tmp_voice.wav"
TMP_SFX   = HERE / "_tmp_sfx.wav"
OUT_MP3   = HERE / "audio_mixed.mp3"
SR = 44100
rng = np.random.default_rng(20261221)

# 1. Decode voiceover to mono/stereo float wav
subprocess.run([
    "ffmpeg", "-y", "-i", str(VOICE_MP3),
    "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", str(TMP_VOICE)
], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

with wave.open(str(TMP_VOICE), "rb") as wf:
    n_samples = wf.getnframes()
    voice = np.frombuffer(wf.readframes(n_samples), dtype=np.int16).astype(np.float32) / 32768.0

dur = n_samples / SR
sfx = np.zeros(n_samples, dtype=np.float32)

def add_clip(t_sec, clip, gain=1.0):
    i0 = int(t_sec * SR)
    if i0 >= n_samples or i0 + len(clip) <= 0:
        return
    a = max(0, i0)
    b = min(n_samples, i0 + len(clip))
    ca = a - i0
    sfx[a:b] += clip[ca:ca + (b - a)] * gain

def bp_noise(length, low, high):
    n = rng.standard_normal(length).astype(np.float32)
    sos = signal.butter(3, [low / (SR / 2), min(0.98, high / (SR / 2))], btype="bandpass", output="sos")
    return signal.sosfilt(sos, n).astype(np.float32)

def lp_noise(length, cutoff):
    n = rng.standard_normal(length).astype(np.float32)
    sos = signal.butter(3, cutoff / (SR / 2), btype="lowpass", output="sos")
    return signal.sosfilt(sos, n).astype(np.float32)

# ---------- SYNTH SFX HELPERS ----------
def make_breeze(total_n):
    raw = lp_noise(total_n, 420)
    lfo = 0.65 + 0.35 * np.sin(2 * np.pi * 0.14 * np.arange(total_n) / SR)
    return raw * lfo * 0.045

def make_bird_chirp(freq=2400):
    L = int(0.18 * SR)
    t = np.linspace(0, 0.18, L)
    f = freq + 850 * np.sin(np.pi * t / 0.18) + 220 * np.sin(2 * np.pi * 24 * t)
    env = np.sin(np.pi * t / 0.18) ** 2
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * env).astype(np.float32)

def make_rooster():
    L = int(1.05 * SR)
    t = np.linspace(0, 1.05, L)
    f = np.interp(t, [0, 0.12, 0.28, 0.42, 0.68, 1.05], [520, 880, 740, 1020, 960, 420])
    env = np.interp(t, [0, 0.06, 0.26, 0.36, 0.44, 0.85, 1.05], [0, 0.8, 0.5, 0.15, 1.0, 0.7, 0])
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.35 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return (tone * env * 0.14).astype(np.float32)

def make_dig():
    # Crisp shovel bite into soil + low earth thump + loose gravel scrape
    L = int(0.42 * SR)
    t = np.linspace(0, 0.42, L)
    thump = np.sin(2 * np.pi * np.cumsum(np.linspace(145, 48, L)) / SR) * np.exp(-t * 18) * 0.85
    crunch = bp_noise(L, 500, 3200) * np.exp(-t * 11) * 0.55
    scrape = bp_noise(L, 1400, 5200) * np.clip((t - 0.08) * 14, 0, 1) * np.exp(-(t - 0.08) * 10) * 0.28
    return (thump + crunch + scrape).astype(np.float32)

def make_whoosh(dur_s=0.38, pitch_up=True):
    L = int(dur_s * SR)
    t = np.linspace(0, dur_s, L)
    env = np.maximum(0.0, np.sin(np.pi * t / dur_s)) ** 1.6
    n = bp_noise(L, 280, 2600 if pitch_up else 1400)
    sw = np.sin(2 * np.pi * np.cumsum(np.linspace(180, 540, L) if pitch_up else np.linspace(480, 140, L)) / SR) * 0.12
    return ((n * 0.48 + sw) * env).astype(np.float32)

def make_paper_unfurl():
    L = int(0.58 * SR)
    t = np.linspace(0, 0.58, L)
    crinkle = bp_noise(L, 1800, 7500) * (0.5 + 0.5 * np.sin(2 * np.pi * 17 * t))
    env = np.maximum(0.0, np.sin(np.pi * t / 0.58)) ** 0.7 * np.exp(-t * 1.4)
    return (crinkle * env * 0.42).astype(np.float32)

def make_ding(freq=1174.66, dur_s=0.55):
    L = int(dur_s * SR)
    t = np.linspace(0, dur_s, L)
    w = (np.sin(2 * np.pi * freq * t) + 0.45 * np.sin(2 * np.pi * freq * 2.0 * t) + 0.15 * np.sin(2 * np.pi * freq * 3.0 * t))
    return (w * np.exp(-t * 6.5) * 0.26).astype(np.float32)

def make_pop(f0=340, f1=780, dur_s=0.12):
    L = int(dur_s * SR)
    t = np.linspace(0, dur_s, L)
    f = np.linspace(f0, f1, L)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 28) * 0.55).astype(np.float32)

def make_boing(f_base=220, dur_s=0.48):
    L = int(dur_s * SR)
    t = np.linspace(0, dur_s, L)
    f = f_base + 140 * np.exp(-t * 6) * np.sin(2 * np.pi * 11 * t) + 95 * (1 - np.exp(-t * 12))
    env = np.exp(-t * 4.8)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * env * 0.36).astype(np.float32)

def make_dun():
    # Comedic shock "DUN!" bass stab
    L = int(0.45 * SR)
    t = np.linspace(0, 0.45, L)
    w = np.sin(2 * np.pi * 110 * t) + 0.6 * np.sin(2 * np.pi * 164.8 * t) + 0.35 * np.sin(2 * np.pi * 220 * t)
    noise = bp_noise(L, 300, 1800) * np.exp(-t * 18) * 0.25
    return ((w * np.exp(-t * 7.0) * 0.38) + noise).astype(np.float32)

def make_wrong_thud():
    L = int(0.48 * SR)
    t = np.linspace(0, 0.48, L)
    f = np.interp(t, [0, 0.18, 0.48], [210, 160, 118])
    w = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.22 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.38
    return (w * np.exp(-t * 5.2) * 0.32).astype(np.float32)

def make_chord(freqs, dur_s=1.4):
    L = int(dur_s * SR)
    t = np.linspace(0, dur_s, L)
    w = np.zeros(L, dtype=np.float32)
    for fi, f in enumerate(freqs):
        delay = fi * 0.055
        td = np.maximum(0, t - delay)
        on = (t >= delay).astype(np.float32)
        w += on * (np.sin(2 * np.pi * f * td) + 0.28 * np.sin(4 * np.pi * f * td)) * np.exp(-td * 2.6)
    return (w / max(1, len(freqs)) * 0.42).astype(np.float32)

def make_bubble(f0=380):
    L = int(0.11 * SR)
    t = np.linspace(0, 0.11, L)
    f = f0 * (1.0 + 1.45 * (t / 0.11) ** 1.6)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.11) * 0.32).astype(np.float32)

def make_buzz(dur_s=0.65):
    L = int(dur_s * SR)
    t = np.linspace(0, dur_s, L)
    f = 185 + 22 * np.sin(2 * np.pi * 7 * t)
    saw = 2 * ((np.cumsum(f) / SR) % 1.0) - 1.0
    env = np.maximum(0.0, np.sin(np.pi * t / dur_s)) ** 1.2
    return (saw * env * 0.09).astype(np.float32)

def make_scratch():
    # Playful head-scratch woodblock flicks
    L = int(0.45 * SR)
    out = np.zeros(L, dtype=np.float32)
    for off in [0.0, 0.11, 0.22, 0.33]:
        i = int(off * SR)
        l2 = int(0.05 * SR)
        t = np.linspace(0, 0.05, l2)
        click = bp_noise(l2, 1600, 4800) * np.exp(-t * 85) * 0.45
        out[i:i + l2] += click
    return out

# ---------- BUILD FULL SOUND DESIGN TIMELINE ----------
# Subtle continuous tropical breeze + birds + morning rooster
sfx += make_breeze(n_samples)
for bt in [2.2, 8.8, 17.5, 27.1, 36.4, 46.8, 56.2, 68.0, 74.5, 86.2, 95.8]:
    add_clip(bt, make_bird_chirp(2150 + rng.integers(0, 650)), 0.085)
    add_clip(bt + 0.14, make_bird_chirp(2600 + rng.integers(0, 500)), 0.065)
add_clip(0.35, make_rooster(), 0.26)

# Shot 01 (0.0–6.6s): 2-beat opening!
#   (0.0–2.85s) Only 2 shovel digs matching stabImpact (digPh0 ~0.28 at t=0.36s & t=1.64s)
for dt in [0.36, 1.64]:
    add_clip(dt, make_dig(), 0.42)
#   (2.85–6.60s) Soft seed scatter / toss sounds for the 3 seed colors (mais, sitaw, kalabasa)
def make_seed_toss():
    L = int(0.24 * SR)
    t = np.linspace(0, 0.24, L)
    # gentle granular sprinkle instead of shovel thump
    sprinkle = np.zeros(L, dtype=np.float32)
    for off in [0.00, 0.045, 0.09, 0.135, 0.18]:
        i = int(off * SR)
        l2 = int(0.032 * SR)
        if i + l2 > L:
            break
        tt = np.linspace(0, 0.032, l2)
        grain = bp_noise(l2, 2200, 6200) * np.exp(-tt * 110) * (0.45 + 0.35 * rng.random())
        sprinkle[i:i + l2] += grain
    return sprinkle

for st in [3.05, 4.10, 5.20]:
    add_clip(st, make_seed_toss(), 0.30)

# Shot 02 (6.6–12.53s): Whip pan to Mang Karyo yelling!
add_clip(6.52, make_whoosh(0.32, False), 0.42)
add_clip(6.65, make_dun(), 0.50)

# Shot 03 (12.53–16.10s): Lorna smirk + animated parchment blueprint unfurls!
add_clip(12.50, make_whoosh(0.34, True), 0.34)
add_clip(12.75, make_paper_unfurl(), 0.65)
add_clip(13.20, make_ding(1046.5), 0.38)
add_clip(13.38, make_ding(1318.5), 0.34)

# Shot 04 (16.10–23.53s): Blueprint step icons pop in sync!
for pt in [16.25, 17.6, 19.0, 20.4]:
    add_clip(pt, make_pop(420, 920), 0.34)
add_clip(20.9, make_paper_unfurl(), 0.38)

# Shots 05–07 (23.53–37.63s): 3 Solo-Crop Problems!
for wt in [23.55, 28.95, 32.92]:
    add_clip(wt, make_whoosh(0.28, False), 0.32)
    add_clip(wt + 0.14, make_wrong_thud(), 0.36)

# Shots 08–09 (37.63–48.60s): Step 1 Mais, Step 2 Sitaw, Step 3 Kalabasa!
add_clip(37.65, make_dig(), 0.42)
add_clip(38.45, make_pop(280, 620), 0.38)
add_clip(42.75, make_pop(360, 760), 0.38)
add_clip(43.25, make_pop(420, 860), 0.36)
add_clip(45.62, make_pop(260, 560), 0.40)
add_clip(46.20, make_ding(880, 0.45), 0.25)

# Shot 10 (48.60–55.30s): Magical Time-Lapse Growth Arpeggio!
add_clip(48.60, make_whoosh(0.55, True), 0.40)
for i, nf in enumerate([523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]):
    add_clip(49.2 + i * 0.42, make_ding(nf, 0.65), 0.28)

# Shot 11 (55.30–60.50s): Sitaw climbs corn stalks!
add_clip(55.30, make_whoosh(0.36, True), 0.30)
for i in range(4):
    add_clip(56.0 + i * 0.75, make_pop(480 + i * 70, 920 + i * 90, 0.10), 0.26)

# Shot 12 (60.50–70.33s): Glass Soil Cutaway — Nitrogen (N₂) bubbling up!
add_clip(60.45, make_whoosh(0.45, False), 0.42)
for i in range(18):
    add_clip(61.1 + i * 0.44 + rng.random() * 0.12, make_bubble(340 + rng.integers(0, 320)), 0.30)
add_clip(65.45, make_ding(987.77, 0.7), 0.28)

# Shot 13 (70.33–76.03s): Kalabasa leaf blanket swoop!
add_clip(70.30, make_whoosh(0.42, True), 0.36)
add_clip(71.50, make_chord([392.0, 493.88, 587.33], 1.1), 0.22)

# Shot 14 (76.03–83.93s): Pests buzz & bounce off!
add_clip(78.10, make_buzz(0.95), 0.52)
add_clip(79.35, make_boing(280, 0.32), 0.36)
add_clip(80.25, make_boing(360, 0.36), 0.40)
add_clip(80.85, make_boing(420, 0.34), 0.38)

# Shot 15 (83.93–91.17s): Golden Sunset Harvest fanfare!
add_clip(83.90, make_whoosh(0.48, True), 0.38)
add_clip(84.20, make_chord([523.25, 659.25, 783.99, 1046.5], 1.8), 0.42)

# Shot 16 (91.17–101.60s): Hero Finale — The Three Sisters!
add_clip(94.45, make_chord([587.33, 739.99, 880.0, 1174.66], 1.6), 0.34)
add_clip(99.50, make_ding(1046.5, 0.8), 0.26)

# Shot 17 (101.60–106.11s): Mang Karyo comedic punchline + head-scratch!
add_clip(101.55, make_whoosh(0.24, True), 0.38)
add_clip(101.68, make_boing(250, 0.46), 0.55)
add_clip(103.55, make_scratch(), 0.58)
add_clip(104.25, make_scratch(), 0.52)
add_clip(105.05, make_ding(783.99, 0.4), 0.22)

# Gentle ducking under voice so narration stays crystal clear!
env_v = np.abs(voice)
win = int(0.08 * SR)
env_v = np.convolve(env_v, np.ones(win) / win, mode="same")
duck = np.clip(1.0 - env_v * 1.9, 0.48, 1.0)
sfx_ducked = np.nan_to_num(sfx * duck, nan=0.0, posinf=0.0, neginf=0.0)
voice = np.nan_to_num(voice, nan=0.0, posinf=0.0, neginf=0.0)

mix = voice * 0.96 + sfx_ducked * 0.62
peak = float(np.max(np.abs(mix)))
if peak > 0.95:
    mix = mix * (0.95 / peak)

# Slight stereo warmth for SFX
sfx_r = np.roll(sfx_ducked, int(0.008 * SR))
mix_l = np.clip(voice * 0.96 + sfx_ducked * 0.62, -0.98, 0.98)
mix_r = np.clip(voice * 0.96 + sfx_r * 0.62, -0.98, 0.98)
stereo = np.stack([mix_l, mix_r], axis=1)
pcm = (stereo * 32767.0).astype(np.int16)

with wave.open(str(TMP_SFX), "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes(pcm.tobytes())

subprocess.run([
    "ffmpeg", "-y", "-i", str(TMP_SFX),
    "-c:a", "libmp3lame", "-b:a", "128k", str(OUT_MP3)
], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

TMP_VOICE.unlink(missing_ok=True)
TMP_SFX.unlink(missing_ok=True)
print(f"Built {OUT_MP3} ({OUT_MP3.stat().st_size:,} bytes, {dur:.2f}s, stereo SFX + narration!)")
