"""
HADAL bull shark — original music bed + SFX synthesis and final mix.
Everything here is generated from scratch (no samples) so it is free of licensing / Content ID risk.

usage: python3 audio.py <timing.json> <voice_norm.wav> <outdir>
writes: music_bed.wav, sfx.wav, mix.wav (48 kHz stereo), sfx_cues.txt
"""
import json, re, sys
import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000
rng = np.random.default_rng(7)
T = json.load(open(sys.argv[1]))
VOICE, OUT = sys.argv[2], sys.argv[3]
SC = {s["id"]: s for s in T["scenes"]}
END = T["scenes"][-1]["end"]
N = int(END * SR) + SR

# ---------------------------------------------------------------- helpers
def t_(d): return np.arange(int(d * SR)) / SR
def lp(x, fc, o=4): return signal.sosfilt(signal.butter(o, fc, "low", fs=SR, output="sos"), x)
def hp(x, fc, o=2): return signal.sosfilt(signal.butter(o, fc, "high", fs=SR, output="sos"), x)
def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
def db(x): return 20 * np.log10(np.sqrt(np.mean(np.square(x))) + 1e-12)
def norm_rms(x, target): return x * 10 ** ((target - db(x)) / 20)
def fades(x, a=0.005, b=0.005):
    na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x
def reverb(x, rt=2.5, wet=0.35, seed=1):
    r = np.random.default_rng(seed); n = int(rt * SR)
    ir = r.standard_normal(n) * np.exp(-np.arange(n) / SR * 6.9 / rt); ir = lp(ir, 3000); ir /= np.sqrt(np.sum(ir ** 2))
    y = signal.fftconvolve(x, ir)[: len(x)]
    return (1 - wet) * x + wet * y
def saw(f, t, nh=8, det=0.0):
    out = np.zeros_like(t)
    for k in range(1, nh + 1): out += np.sin(2 * np.pi * f * (1 + det) * k * t + k) / k
    return out
NOTE = lambda n: 440 * 2 ** ((n - 69) / 12)  # midi -> Hz

def piano(f, d=3.5, vel=1.0):
    t = t_(d); x = np.zeros_like(t)
    for k, a in enumerate([1, 0.55, 0.3, 0.18, 0.1, 0.06], 1):
        x += a * np.sin(2 * np.pi * f * k * (1 + 0.0004 * k * k) * t) * np.exp(-t * (1.1 + 0.6 * k))
    x *= (1 - np.exp(-t * 400)) * vel
    return lp(x, 2200)

def place(buf, x, at):
    i = int(at * SR)
    if i < 0: x = x[-i:]; i = 0
    j = min(len(buf), i + len(x)); buf[i:j] += x[: j - i]

# ---------------------------------------------------------------- music tracks (mono, full length, cheap)
def track_A(n):  # tension: sub drone + dark pad + slow 70 BPM pulse + distant pings
    t = np.arange(n) / SR
    x = 0.5 * np.sin(2 * np.pi * 36.71 * t) + 0.35 * np.sin(2 * np.pi * 73.42 * t + 0.4 * np.sin(2 * np.pi * 0.07 * t))
    x *= 0.75 + 0.25 * np.sin(2 * np.pi * 0.045 * t)
    pad = sum(saw(NOTE(m), t, 6, d) for m, d in [(38, 0.002), (45, -0.003), (53, 0.001), (50, -0.001)])
    x += 0.18 * lp(pad, 650) * (0.6 + 0.4 * np.sin(2 * np.pi * t / 14))
    x += 0.15 * lp(rng.standard_normal(n), 110)
    beat = 60 / 70
    th = t_(0.5); thump = np.sin(2 * np.pi * (55 - 20 * th) * th) * np.exp(-th * 9)
    for k in range(int(n / SR / beat)):
        place(x, thump * (0.55 if k % 4 == 0 else 0.32), k * beat)
    pt = t_(2.5); ping = np.sin(2 * np.pi * 659.3 * pt) * np.exp(-pt * 2.6) * (1 - np.exp(-pt * 300))
    tt = 3.0
    while tt < n / SR:
        place(x, 0.12 * ping, tt); tt += 7 + rng.random() * 5
    return reverb(x, 3.0, 0.3, 2)

def track_B(n):  # journey: D lydian pad + soft low plucks (72 BPM eighths)
    t = np.arange(n) / SR
    pad = sum(saw(NOTE(m), t, 5, d) for m, d in [(50, 0.002), (57, -0.002), (64, 0.001), (68, -0.001)])
    x = 0.16 * lp(pad, 1000) * (0.65 + 0.35 * np.sin(2 * np.pi * t / 11))
    x += 0.35 * np.sin(2 * np.pi * 73.42 * t)
    seq = [50, 57, 64, 57, 54, 57, 64, 61]
    step = 60 / 72 / 2
    pt = t_(1.0)
    for k in range(int(n / SR / step)):
        f = NOTE(seq[k % len(seq)])
        pl = (np.sin(2 * np.pi * f * pt) + 0.3 * np.sin(4 * np.pi * f * pt)) * np.exp(-pt * 4.5) * (1 - np.exp(-pt * 500))
        place(x, 0.11 * pl * (1.0 if k % 2 == 0 else 0.7), k * step)
    return reverb(lp(x, 1600), 2.6, 0.35, 3)

def track_C(n):  # history: sparse low piano + vinyl crackle, somber
    t = np.arange(n) / SR
    x = 0.12 * lp(sum(saw(NOTE(m), t, 4) for m in [38, 45, 53]), 500)
    tt = 0.5
    notes = [38, 45, 50, 53, 57, 60, 52, 48]
    while tt < n / SR:
        m = notes[rng.integers(len(notes))]
        place(x, 0.5 * piano(NOTE(m), 4.0, 0.7 + 0.3 * rng.random()), tt)
        if rng.random() < 0.3: place(x, 0.35 * piano(NOTE(m - 12), 4.0), tt)
        tt += 1.6 + rng.random() * 1.0
    crackle = np.zeros(n); idx = rng.integers(0, n, int(n / SR * 25)); crackle[idx] = rng.standard_normal(len(idx)) * 0.6
    x += hp(crackle, 1500) * 0.5 + 0.01 * hp(rng.standard_normal(n), 3000)
    return lp(reverb(x, 2.4, 0.3, 4), 2500)

def track_D(n):  # reflection: warm D add9 pad + soft pentatonic piano
    t = np.arange(n) / SR
    pad = sum(saw(NOTE(m), t, 5, d) for m, d in [(38, 0.001), (45, -0.002), (54, 0.002), (64, -0.001)])
    x = 0.2 * lp(pad, 900) * (0.7 + 0.3 * np.sin(2 * np.pi * t / 13))
    x += 0.3 * np.sin(2 * np.pi * 73.42 * t)
    tt = 1.0; pent = [62, 64, 66, 69, 71, 74]
    while tt < n / SR:
        place(x, 0.22 * piano(NOTE(pent[rng.integers(len(pent))]), 3.5, 0.6), tt); tt += 2.2 + rng.random() * 1.6
    return reverb(lp(x, 1800), 3.2, 0.4, 5)

# which track per scene (spec 3.2)
def which(sid):
    k = int(sid[1:])
    if 17 <= k <= 24: return "B"
    if 27 <= k <= 30 or 32 <= k <= 36: return "C"
    if k >= 44: return "D"
    return "A"   # S01–S16, S25–S26, S31, S37–S43

# ---------------------------------------------------------------- word triggers (mirrors lib.tsx)
NUMS = {"one": "1", "two": "2", "three": "3", "four": "4", "five": "5", "six": "6", "ten": "10", "twelve": "12", "thirteen": "13", "seventeen": "17", "hundred": "100", "thousand": "1000"}
def norm(s):
    x = re.sub(r"[^a-z0-9']", "", s.lower().replace("’", "'")); x = re.sub(r"'s$", "", x); return NUMS.get(x, x)
def at(sid, word, nth=1):
    sc = SC[sid]; k = norm(word)
    hits = [w for w in T["words"] if sc["start"] - 0.2 <= w["s"] < sc["end"] and (norm(w["w"]) == k or (len(k) > 4 and norm(w["w"]).startswith(k)))]
    if len(hits) < nth: print("SFX trigger missing", sid, word); return (sc["start"] + sc["end"]) / 2
    return max(sc["start"], hits[nth - 1]["s"] - 0.05)
def st(sid): return SC[sid]["start"]
def en(sid): return SC[sid]["end"]

# ---------------------------------------------------------------- SFX synthesis
def sfx_bump():
    t = t_(0.7); x = np.sin(2 * np.pi * (48 - 12 * t) * t) * np.exp(-t * 7) + 0.35 * np.sin(2 * np.pi * 96 * t) * np.exp(-t * 12)
    x += 0.4 * lp(rng.standard_normal(len(t)), 220) * np.exp(-t * 30)
    return fades(lp(x, 400))
def sfx_heart(n_beats=6, bpm=58):
    out = np.zeros(int((n_beats * 60 / bpm + 0.6) * SR)); t = t_(0.35)
    th = np.sin(2 * np.pi * (62 - 20 * t) * t) * np.exp(-t * 16)
    for k in range(n_beats):
        place(out, th, k * 60 / bpm); place(out, 0.7 * th, k * 60 / bpm + 0.24)
    return fades(lp(out, 160))
def sfx_sonar():
    t = t_(2.2); x = np.sin(2 * np.pi * (1180 - 60 * t) * t) * np.exp(-t * 3.2) * (1 - np.exp(-t * 600))
    return fades(reverb(x, 1.8, 0.45, 9))
def sfx_whoosh(d=0.9):
    t = t_(d); n = rng.standard_normal(len(t)); env = np.sin(np.pi * t / d) ** 2
    out = np.zeros_like(t); seg = 512
    for i in range(0, len(t), seg):
        f = 300 + 900 * np.sin(np.pi * i / len(t))
        out[i:i + seg] = bp(n[max(0, i - 2048):i + seg], f * 0.7, f * 1.3)[-len(n[i:i + seg]):]
    return fades(lp(out * env, 1800))
def sfx_strike():
    t = t_(0.28); n = bp(rng.standard_normal(len(t)), 1800, 5000)
    am = 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 38 * t + rng.random())) * (rng.random(len(t)) > 0.3)
    return fades(n * am * np.minimum(1, t * 40) * np.exp(-t * 3), 0.005, 0.03)
def sfx_thud():
    t = t_(0.35); x = np.sin(2 * np.pi * (75 - 35 * t) * t) * np.exp(-t * 14) + 0.3 * lp(rng.standard_normal(len(t)), 600) * np.exp(-t * 60)
    return fades(x)
def sfx_tick():
    t = t_(0.05); x = np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 220) + 0.5 * bp(rng.standard_normal(len(t)), 2500, 6000) * np.exp(-t * 500)
    return fades(x, 0.0005, 0.005)
def sfx_splash(d=1.2, n_b=7):
    out = np.zeros(int(d * SR))
    for k in range(n_b):
        L = int((0.08 + rng.random() * 0.2) * SR); tt = np.arange(L) / SR
        b = bp(rng.standard_normal(L), 400 + rng.random() * 400, 2500 + rng.random() * 2000) * np.exp(-tt * (10 + rng.random() * 15))
        place(out, b * (0.5 + 0.5 * rng.random()), rng.random() * (d - 0.3))
    return fades(out)
def sfx_jaw():
    x = 0.8 * sfx_thud()
    for k in range(5):
        L = int(0.025 * SR); c = bp(rng.standard_normal(L), 700, 2400) * np.exp(-np.arange(L) / SR * 120)
        place(x, c * 0.6, 0.01 + k * 0.022)
    return fades(x)
def sfx_paper():
    t = t_(0.7); n = hp(rng.standard_normal(len(t)), 1500)
    env = lp((rng.random(len(t)) > 0.985).astype(float) * 30, 40) + 0.3
    return fades(n * env * np.sin(np.pi * t / 0.7), 0.005, 0.05)
def sfx_bubbles(d=1.0):
    out = np.zeros(int(d * SR))
    for k in range(14):
        L = int(0.04 * SR); tt = np.arange(L) / SR; f0 = 300 + rng.random() * 500
        place(out, np.sin(2 * np.pi * (f0 + 6000 * tt) * tt) * np.exp(-tt * 60) * 0.6, rng.random() * (d - 0.05))
    return fades(lp(out, 2000))
def sfx_rush(d=2.6):
    t = t_(d); return fades(lp(rng.standard_normal(len(t)), 700) * np.sin(np.pi * t / d) ** 1.5, 0.05, 0.3)
def sfx_golf():
    t = t_(0.06); click = np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 150) + bp(rng.standard_normal(len(t)), 2000, 6000) * np.exp(-t * 300)
    w = 0.4 * sfx_whoosh(0.35); x = np.zeros(int(0.5 * SR)); place(x, w, 0); place(x, click, 0.3)
    return fades(x)
def echo(x, delays=(0.28, 0.56), gains=(0.45, 0.2)):
    y = np.concatenate([x, np.zeros(int(0.8 * SR))])
    for d, g in zip(delays, gains): place(y, x * g, d)
    return y

def sfx_prick():
    t = t_(0.18); click = np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 400)
    whisper = hp(rng.standard_normal(len(t)), 5000) * np.exp(-t * 28) * 0.35
    return fades(click + whisper, 0.0005, 0.01)
def sfx_fire():
    t = t_(0.16); n = rng.standard_normal(len(t)); out = np.zeros_like(t); seg = 256
    for i in range(0, len(t), seg):
        f = 3500 * (1 - i / len(t)) + 700
        out[i:i + seg] = bp(n[max(0, i - 1024):i + seg], f * 0.6, min(f * 1.4, 20000))[-len(n[i:i + seg]):]
    click = np.sin(2 * np.pi * 1500 * t) * np.exp(-t * 300) * 0.5
    return fades(out * np.exp(-t * 22) + click, 0.001, 0.02)
def sfx_itch(d=1.8):
    out = np.zeros(int(d * SR))
    for k in range(260):
        L = int(0.004 * SR); g = bp(rng.standard_normal(L), 2500, 7000) * np.hanning(L)
        place(out, g * (0.3 + 0.7 * rng.random()), rng.random() * (d - 0.01))
    env = np.sin(np.pi * np.arange(len(out)) / len(out)) ** 0.7
    return fades(out * env, 0.02, 0.05)
def sfx_waves(d=4.0):
    t = t_(d); n = lp(rng.standard_normal(len(t)), 900) + 0.3 * hp(lp(rng.standard_normal(len(t)), 4000), 1500)
    env = 0.25 + 0.75 * np.clip(np.sin(np.pi * t / 2.2) ** 2, 0, 1)
    return fades(n * env * np.minimum(1, t / 0.5), 0.3, 0.8)
def sfx_pen(d=1.4):
    out = np.zeros(int(d * SR)); tt = 0.05
    while tt < d - 0.2:
        L = int((0.08 + rng.random() * 0.12) * SR); x = bp(rng.standard_normal(L), 2000, 6000)
        x *= (0.5 + 0.5 * np.abs(np.sin(np.arange(L) / SR * 2 * np.pi * (25 + rng.random() * 15)))) * np.hanning(L)
        place(out, x * 0.8, tt); tt += L / SR + 0.03 + rng.random() * 0.05
    return fades(out, 0.01, 0.05)

LIB = {"bump": sfx_bump, "heartbeat": sfx_heart, "sonar": sfx_sonar, "whoosh": sfx_whoosh, "strike": sfx_strike, "thud": sfx_thud, "tick": sfx_tick,
       "splash": sfx_splash, "jaw": sfx_jaw, "paper": sfx_paper, "bubbles": sfx_bubbles, "rush": sfx_rush, "golf": sfx_golf,
       "splash_small": lambda: sfx_splash(0.6, 3), "bump_echo": lambda: echo(sfx_bump()),
       "prick": sfx_prick, "fire": sfx_fire, "itch": sfx_itch, "waves": sfx_waves, "pen": sfx_pen, "swish": lambda: sfx_whoosh(0.45),
       "waves_old": lambda: lp(sfx_waves(3.5), 1500), "heartbeat_once": lambda: sfx_heart(1),
       "itch_long": lambda: fades(sfx_itch(max(1.0, ITCH_LONG))[: int(max(1.0, ITCH_LONG) * SR)], 0.02, 0.004)}
# video #2 Fix 2: SFX at −16 dB (soft ticks and very quiet textures lower), ducked 4 dB under the voice
LEVEL = {"bump": -16, "heartbeat": -18, "sonar": -18, "whoosh": -17, "strike": -16, "thud": -16, "tick": -21, "splash": -17, "jaw": -16,
         "paper": -17, "bubbles": -20, "rush": -19, "golf": -17, "splash_small": -19, "bump_echo": -18,
         "prick": -16, "fire": -16, "itch": -24, "waves": -22, "pen": -18, "swish": -19,
         "waves_old": -24, "heartbeat_once": -18, "itch_long": -23}

# (time_seconds, sfx, gain_db, word_tied, scene)
cues = []
def cue(time, name, g=0.0, word=True):
    sid = max((x for x in T["scenes"] if x["start"] <= time + 1e-6), key=lambda x: x["start"])["id"]
    cues.append((time, name, g, word, sid))
# --- Cold open
cue(st("S01") + 0.3, "waves", 0, False)
for w in ["jellyfish", "sharks", "shell"]: cue(at("S03", w) + 0.15, "tick")          # ✓ appears 150 ms after the word
cue(at("S04", "prick"), "prick")
cue(at("S05", "itch"), "itch", 0, False)
cue(at("S05", "hold"), "heartbeat", -2, False)
# --- Not just a shell
cue(st("S06") - 0.3, "whoosh", 0, False)
cue(at("S07", "category"), "thud")
for w in ["fastest", "insulin", "antivenom"]: cue(at("S07", w), "tick")
# S08: 0.5 s of silence (music dip) handled below
cue(st("S10") - 0.3, "whoosh", 0, False)                                              # chapter: The slowest hunter
# --- The slowest hunter
cue(at("S11", "fast"), "swish", 0, False); cue(at("S11", "dart"), "swish", -2, False)
cue(at("S13", "cheats"), "thud", -4)
cue(at("S15", "fires"), "fire")
# --- The poison cloud
cue(st("S17") - 0.3, "whoosh", 0, False)
cue(at("S19", "releases"), "whoosh", -6, False)                                       # soft airy hiss
cue(at("S20", "insulin"), "sonar", -3)                                                # HUD lock-on
cue(at("S23", "fire"), "fire", -5)
# --- The itch
cue(st("S25") - 0.3, "whoosh", 0, False)
s26 = st("S26"); n200 = at("S26", "200") - s26
for k in range(0, 200, 20): cue(s26 + 0.2 + k / 200 * max(0.6, n200 - 0.2), "tick", -5, False)
cue(at("S27", "let's"), "paper", 0, False)
cue(at("S28", "woman"), "waves_old", 0, False)
i29 = at("S29", "itch"); d29 = at("S29", "died") - 0.3
cues.append((i29, "itch_long", 0, False, "S29")); ITCH_LONG = d29 - i29              # stops abruptly, then ~1 s near silence
cue(at("S30", "naturalist"), "pen", 0, False)
cue(at("S31", "that's", 2), "heartbeat_once", 0, False)
# --- Has it happened since?
cue(st("S32") - 0.3, "whoosh", 0, False)
s33 = st("S33"); n36 = at("S33", "36")
for k in range(0, 36, 6): cue(n36 + k * 0.025 * 1.0, "tick", -5, False)
cue(at("S34", "geography"), "thud", -4)
cue(at("S36", "myth"), "paper")
# --- What would you do?
cue(st("S37") - 0.3, "whoosh", 0, False)
cue(at("S37", "feel"), "itch", 0, False)
for sid, back in [("S38", 1.2), ("S39", 1.2), ("S40", 0.8)]:
    cue(en(sid) - back + (0.2 if back > 1 else 0.1), "strike", 0, False)
for w in ["press", "keep", "hospital"]: cue(at("S41", w), "tick")
cue(at("S43", "up"), "thud")
# --- The surprising part
cue(st("S44") - 0.3, "whoosh", 0, False)
s48 = st("S48")
for w, mn in [("studied", 1.6), ("copied", 2.1), ("medicine", 2.6)]: cue(s48 + max(mn, at("S48", w) - s48), "tick", 0, False)
# --- Ending
cue(st("S51") - 0.3, "whoosh", -4, False)
cue(st("S51") + 0.6, "waves", 0, False)
cue(at("S53", "picture"), "tick", 2)                                                  # camera click
cue(st("S54") + 4.0, "waves", 2, False)                                               # the wave washes over the shell
MUSIC_DIPS = [(st("S08"), 0.5), (d29 + 0.02, 1.0)]
# ---------------------------------------------------------------- build
voice, vsr = sf.read(VOICE)
assert vsr == SR, vsr
if voice.ndim > 1: voice = voice.mean(1)
voice = np.concatenate([voice, np.zeros(max(0, N - len(voice)))])[:N]

# voice envelope for ducking
env = np.sqrt(signal.sosfilt(signal.butter(2, 8, "low", fs=SR, output="sos"), voice ** 2).clip(0))
env_db = 20 * np.log10(env + 1e-9)
speech = np.clip((env_db + 45) / 12, 0, 1)                       # 0..1 "voice active"
sm = signal.sosfilt(signal.butter(1, 3, "low", fs=SR, output="sos"), speech)   # smooth (≈ attack/release)
v_rms = db(voice[np.abs(voice) > 1e-4])

# music: segments per scene with 2 s crossfades
print("synthesising music…")
tracks = {}
for name, fn in [("A", track_A), ("B", track_B), ("C", track_C), ("D", track_D)]:
    x = fn(N).astype(np.float32); tracks[name] = norm_rms(x, -20)
gain = {k: np.zeros(N, np.float32) for k in tracks}
segs = []
for s in T["scenes"]:
    w = which(s["id"])
    if segs and segs[-1][0] == w: segs[-1][2] = s["end"]
    else: segs.append([w, s["start"], s["end"]])
XF = 2.0
for i, (w, a, b_) in enumerate(segs):
    g = np.zeros(N, np.float32)
    ia, ib = int(max(0, a - XF / 2) * SR), int(min(END, b_ + XF / 2) * SR)
    g[ia:ib] = 1
    if i > 0: g[ia:ia + int(XF * SR)] = np.linspace(0, 1, int(XF * SR))
    if i < len(segs) - 1: g[ib - int(XF * SR):ib] = np.linspace(1, 0, int(XF * SR))
    gain[w] = np.maximum(gain[w], g)
gain["C"] *= 1.0
gain["D"] *= 10 ** (2 / 20)  # spec: lift D slightly
music = sum(tracks[k] * gain[k] for k in tracks)
# fade in 2 s, fade out last 3 s
music[: 2 * SR] *= np.linspace(0, 1, 2 * SR)
fo = int((END - 3) * SR); music[fo:int(END * SR)] *= np.linspace(1, 0, int(END * SR) - fo); music[int(END * SR):] = 0
BED_REL = -8.0      # reference-leaning: bed ≈ 8 dB under voice RMS (style_notes §16)
music = music * 10 ** ((v_rms + BED_REL - db(music[: int((END - 4) * SR)])) / 20)
music = music * 10 ** (-4 * sm / 20)   # sidechain duck 4 dB under speech
for (a0, d0) in MUSIC_DIPS:                # short music silences (e.g. the comic beat in S08)
    i0, i1, f = int(a0 * SR), int((a0 + d0) * SR), int(0.06 * SR)
    music[i0 - f:i0] *= np.linspace(1, 0, f)[:, None] if music.ndim > 1 else np.linspace(1, 0, f)
    music[i0:i1] = 0
    music[i1:i1 + f] *= np.linspace(0, 1, f)[:, None] if music.ndim > 1 else np.linspace(0, 1, f)

# sfx
sfx = np.zeros(N, np.float32)
cache = {}
log = []
for (tm, name, g, word, sid) in sorted(cues):
    if name not in cache:
        x = LIB[name](); pk = np.argmax(np.abs(x)); w0 = max(0, pk - int(0.05 * SR))
        cache[name] = norm_rms(x, LEVEL[name] + 0) if False else x * 10 ** ((LEVEL[name] - db(x[w0:w0 + int(0.3 * SR)])) / 20)
    x = cache[name] * 10 ** (g / 20)
    i = int(tm * SR)
    duck = 10 ** (-4 * sm[min(N - 1, i)] / 20)
    place(sfx, (x * duck).astype(np.float32), tm)
    log.append(f"{int(tm // 60)}:{tm % 60:05.2f}  {sid}  {name:10s} {LEVEL[name] + g:+.0f} dB")

stereo = lambda m, w=0.0: np.stack([m * (1 - w), m * (1 + w)], 1)
mus_st = np.stack([music, signal.sosfilt(signal.butter(1, 0.5, "high", fs=SR, output="sos"), music) * 0.0 + np.roll(music, int(0.012 * SR))], 1)
mix = stereo(voice) + mus_st + stereo(sfx)
sf.write(f"{OUT}/music_bed.wav", mus_st.astype(np.float32), SR)
sf.write(f"{OUT}/sfx.wav", sfx.astype(np.float32), SR)
sf.write(f"{OUT}/mix_raw.wav", mix.astype(np.float32), SR, subtype="FLOAT")
open(f"{OUT}/sfx_log.txt", "w").write("time      scene  sfx        level\n" + "\n".join(log) + "\n")
print("voice rms", round(v_rms, 1), "music rms", round(db(music[: int((END - 4) * SR)]), 1), "cues", len(log), "duration", round(N / SR, 2))
