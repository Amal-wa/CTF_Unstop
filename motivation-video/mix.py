"""Synthesise a 128 BPM track that follows the edit, add the voices with ducking -> out/audio.wav"""
import json, os, wave
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(f'{HERE}/out/timeline.json'))
SR, DUR = 44100, TL['duration']
N = int(SR * DUR)
B = 60 / TL['bpm']
rng = np.random.default_rng(5)
music = np.zeros((N, 2)); voice = np.zeros(N); sfx = np.zeros((N, 2))
INTRO, DROP, END = TL['introEnd'], TL['dropStart'], TL['speechEnd']
FULL = DROP + 8 * B  # after the drop montage


def note(m): return 440 * 2 ** ((m - 69) / 12)
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f): return sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x)
def hp(x, f): return sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x)


def put(buf, sig, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i < 0 or i >= N: return
    sig = sig[:N - i] * g
    if buf.ndim == 1: buf[i:i + len(sig)] += sig; return
    buf[i:i + len(sig), 0] += sig * min(1, 1 - pan)
    buf[i:i + len(sig), 1] += sig * min(1, 1 + pan)


def xs(d): return np.arange(int(d * SR)) / SR
def kick():
    x = xs(0.42); f = 48 + 140 * np.exp(-x * 35)
    return np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 7.5))
def clap():
    x = xs(0.25); n = bp(rng.standard_normal(len(x)), 900, 5000)
    e = np.exp(-x * 22) + 0.6 * np.exp(-np.maximum(0, x - 0.012) * 30) * (x > 0.012)
    return n * e
def hat(d=0.06): x = xs(d); return hp(rng.standard_normal(len(x)), 7500) * np.exp(-x * 60)
def impact():
    x = xs(2.0); f = 30 + 90 * np.exp(-x * 6)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 2.2)
    s += lp(rng.standard_normal(len(x)), 3000) * np.exp(-x * 9) * 0.7
    return np.tanh(1.5 * s)
def whoosh(d=0.32):
    x = xs(d); n = rng.standard_normal(len(x)); ph = x / d
    return (bp(n, 300, 1500) * (1 - ph) + bp(n, 2000, 8000) * ph) * np.sin(np.pi * ph) ** 2
def saw(f, d, det=(-0.11, 0, 0.11)):
    x = xs(d); out = np.zeros(len(x))
    for k in det: ff = f * 2 ** (k / 12); out += 2 * ((x * ff + rng.random()) % 1) - 1
    return out / len(det)


# ---------------- chords: Am F C G, 2 bars each
CH = [[57, 60, 64], [53, 57, 60], [48, 55, 60], [55, 59, 62]]
bar = 4 * B
def chord_at(t): return CH[int(t // (2 * bar)) % 4]

# pads / supersaws per 2-bar block
t = 0.0
while t < END + 0.01:
    d = 2 * bar; ch = chord_at(t + 0.01)
    full = t >= FULL - 0.01
    x = xs(d + 0.4); env = np.minimum(1, x / 0.05) * np.clip((d + 0.4 - x) / 0.4, 0, 1)
    for m in ch:
        sig = lp(saw(note(m + 12 if full else m), d + 0.4), 3800 if full else 1400) * env
        put(music, sig, t, 0.07 if full else 0.06, -0.5); put(music, sig, t, 0.07 if full else 0.06, 0.5)
    t += d

# drums + bass on the beat grid
beats = np.arange(0, END, B)
for i, b in enumerate(beats):
    if b < INTRO - 0.01: continue
    in_drop = DROP - 0.01 <= b < FULL - 0.01
    put(music, kick(), b, 0.55)
    if b >= FULL - 0.01 or in_drop:
        if i % 2 == 1: put(music, clap(), b, 0.35)
    put(music, hat(), b + B / 2, 0.12, 0.3)
    if b >= FULL: put(music, hat(0.03), b + B / 4, 0.05, -0.3); put(music, hat(0.03), b + 3 * B / 4, 0.05, -0.3)
    # bass: off-beat 8ths on chord root
    root = chord_at(b + 0.01)[0] - 24
    for k, off in enumerate((0.0, B / 2)):
        x = xs(B / 2 * 0.95)
        s = np.tanh(2 * np.sin(2 * np.pi * note(root) * x)) * np.exp(-x * (4 if k else 9))
        put(music, lp(s, 900), b + off, 0.22 if k else 0.12)

# arpeggio in the full section
for i, b in enumerate(np.arange(FULL, END, B / 4)):
    ch = chord_at(b + 0.01); m = (ch + [ch[0] + 12])[i % 4] + 12
    x = xs(0.18); s = (np.sin(2 * np.pi * note(m) * x) + 0.3 * np.sin(4 * np.pi * note(m) * x)) * np.exp(-x * 22)
    put(music, s, b, 0.06, 0.6 if i % 2 else -0.6)

# riser + snare roll into the drop
x = xs(DROP - (DROP - 3.0)); r = hp(rng.standard_normal(len(x)), 1200) * (x / x[-1]) ** 2
put(music, r, DROP - 3.0, 0.18)
for k, b in enumerate(np.arange(DROP - 2 * bar / 2, DROP, B / 4)):
    put(music, clap(), b, 0.08 + 0.25 * k / 16)

# ---------------- SFX: impacts on slam words, whooshes on cuts, final hit
for s in TL['shots']:
    if s['type'] == 'slam':
        for w in s['words']: put(sfx, impact(), w['t'], 0.28)
for s in TL['shots'][1:]:
    put(sfx, whoosh(), s['start'] - 0.16, 0.22)
put(sfx, impact(), END, 0.6)
# end sting: big open chord ringing out
x = xs(DUR - END); env = np.exp(-x * 0.7) * np.minimum(1, x / 0.02)
for m in [45, 57, 64, 69, 72, 76]:
    s = lp(saw(note(m), DUR - END), 2500) * env
    put(music, s, END, 0.06, -0.4); put(music, s, END, 0.06, 0.4)

# ---------------- voices
for s in TL['shots']:
    if s['type'] != 'talk': continue
    v, sr = sf.read(f'{HERE}/out/voice_{s["id"]}.wav')
    v = hp(v, 90)
    v = np.tanh(v * 1.6) / np.tanh(1.6)
    put(voice, v, s['voiceStart'], 0.9)

# ducking: music down while someone is talking
act = lp(np.abs(voice), 8); act = np.clip(act / (act.max() * 0.25), 0, 1)
duck = 1 - 0.65 * act
music *= duck[:, None]
# sidechain pump from the kick
pump = np.ones(N)
for b in beats:
    if b < INTRO: continue
    i = int(b * SR); n = int(B * SR); x = np.arange(n) / n
    pump[i:i + n] = np.minimum(pump[i:i + n], 0.55 + 0.45 * np.minimum(1, x / 0.45))
music *= pump[:, None] ** 0.6

mix = music * 0.9 + sfx * 0.8 + voice[:, None] * 1.0
fade = np.clip((DUR - np.arange(N) / SR) / 0.8, 0, 1)
mix *= fade[:, None]
mix = np.tanh(mix * 1.4)
mix /= np.max(np.abs(mix)) / 0.95
with wave.open(f'{HERE}/out/audio.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
print('audio.wav written')
