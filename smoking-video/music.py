"""Synthesise the 60 s soundtrack (pad + beat + SFX synced to index.html) -> out/music.wav"""
import os
import wave
import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
DUR = 60.0
N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(1)
out = np.zeros((N, 2))

CUTS = [6, 12, 18, 25, 32, 39, 45, 55]
BEAT = 0.6  # 100 BPM


def note(n):  # midi -> Hz
    return 440.0 * 2 ** ((n - 69) / 12)


def add(sig, start, gain=1.0, pan=0.0):
    i = int(start * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    out[i:i + len(sig), 0] += sig * gain * (1 - pan) ** 0.5 if pan > 0 else sig * gain
    out[i:i + len(sig), 1] += sig * gain * (1 + pan) ** 0.5 if pan < 0 else sig * gain


def env_ad(n, a, d):
    x = np.arange(n) / SR
    return np.minimum(1, x / max(a, 1e-4)) * np.exp(-x / d)


def lp(x, f):
    return sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x)


def hp(x, f):
    return sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x)


# ---------------------------------------------------------------- pad
minor = [[57, 60, 64, 69], [53, 57, 60, 65], [48, 55, 60, 64], [55, 59, 62, 67]]  # Am F C G
major = [[48, 55, 64, 67], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]]  # C G Am F
segs = []
tt = 0.0
i = 0
while tt < 45:
    segs.append((tt, 4.8, minor[i % 4])); tt += 4.8; i += 1
segs = [(s, min(d, 45 - s), c) for s, d, c in segs if s < 45]
for k in range(4):
    segs.append((45 + k * 2.5, 2.5, major[k]))
segs.append((55, 5.0, [48, 55, 60, 64, 72]))

for s, d, chord in segs:
    n = int((d + 1.2) * SR)
    x = np.arange(n) / SR
    e = np.minimum(1, x / 0.7) * np.clip((d + 1.2 - x) / 1.0, 0, 1)
    for m in chord:
        f = note(m)
        for det, pan in ((-0.12, -0.6), (0.12, 0.6)):
            ff = f * 2 ** (det / 12)
            w = sum(np.sin(2 * np.pi * h * ff * x + h) / h ** 1.6 for h in range(1, 5))
            add(w * e, s, 0.035, pan)
    # bass root
    fb = note(chord[0] - 12)
    add(np.tanh(1.5 * np.sin(2 * np.pi * fb * x)) * e, s, 0.06)

# ---------------------------------------------------------------- drums
def kick():
    n = int(0.45 * SR); x = np.arange(n) / SR
    f = 45 + 110 * np.exp(-x * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 9)


def hat():
    n = int(0.08 * SR)
    return hp(rng.standard_normal(n), 7000) * env_ad(n, 0.001, 0.02)


def thump(gain):
    n = int(0.35 * SR); x = np.arange(n) / SR
    f = 40 + 50 * np.exp(-x * 25)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 14) * gain


K, H = kick(), hat()
b = 6.0
while b < 55:
    if not 25 <= b < 32:  # heartbeat replaces the kick during the heart scene
        add(K, b, 0.32 if b >= 45 else 0.22)
        if b >= 12:
            add(H, b + BEAT / 2, 0.05 if b < 45 else 0.08, 0.3)
    b += BEAT

# heartbeat (same timing as scene 5 in index.html)
k = 0
while 25.3 + k * 0.85 < 32:
    add(thump(0.75), 25.3 + k * 0.85)
    add(thump(0.45), 25.3 + k * 0.85 + 0.2)
    k += 1

# ---------------------------------------------------------------- arpeggio (hopeful section)
def pluck(f, d=0.45):
    n = int(d * SR); x = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(4 * np.pi * f * x)) * env_ad(n, 0.003, 0.15)


for k in range(4):
    chord = major[k]
    tones = [chord[1] + 12, chord[2] + 12, chord[3] + 12, chord[2] + 12]
    for j in range(8):
        tm = 45 + k * 2.5 + j * 0.3125
        add(pluck(note(tones[j % 4])), tm, 0.07, 0.4 if j % 2 else -0.4)

# ---------------------------------------------------------------- SFX
def whoosh(d=0.9):
    n = int(d * SR); x = np.arange(n) / SR
    nz = rng.standard_normal(n)
    lo, hi = lp(nz, 900), hp(lp(nz, 6000), 2500)
    ph = x / d
    bell = np.sin(np.pi * ph) ** 2
    return (lo * (1 - ph) + hi * ph * 0.7) * bell


for c in CUTS:
    add(whoosh(), c - 0.45, 0.35, 0.0)


def boom():
    n = int(1.6 * SR); x = np.arange(n) / SR
    f = 35 + 60 * np.exp(-x * 8)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 2.5)
    s += lp(rng.standard_normal(n), 2500) * np.exp(-x * 12) * 0.4
    return s


for tm, g in ((1.0, 0.5), (8.8, 0.45), (13.0, 0.3), (56.6, 0.5)):
    add(boom(), tm, g)


def pop():
    n = int(0.12 * SR); x = np.arange(n) / SR
    return np.sin(2 * np.pi * (900 - 3000 * x) * x) * np.exp(-x * 40)


for i in range(8):      # chemical bubbles
    add(pop(), 13.0 + i * 0.22, 0.12, (i % 2) * 0.6 - 0.3)
for i in range(4):      # body cards
    add(pop(), 32.9 + i * 0.4, 0.15)
for at in [1.0 + 7 * (1800 - (1700 - i * 370)) / 1680 for i in range(5)]:  # recovery milestones
    add(pluck(note(84), 0.8), 45 + at, 0.12)

# riser into outro
n = int(1.6 * SR); x = np.arange(n) / SR
riser = hp(rng.standard_normal(n), 1500) * (x / 1.6) ** 2
add(riser, 53.4, 0.12)

# ---------------------------------------------------------------- master
out *= np.minimum(1, t / 0.5)[:, None]
out *= np.clip((DUR - t) / 1.2, 0, 1)[:, None]
out = np.tanh(out * 1.2)
out /= np.max(np.abs(out)) / 0.89
os.makedirs(os.path.join(os.path.dirname(__file__), 'out'), exist_ok=True)
with wave.open(os.path.join(os.path.dirname(__file__), 'out', 'music.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype('<i2').tobytes())
print('music.wav written')
