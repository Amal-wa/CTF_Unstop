"""
HADAL Greenland shark — original music bed + SFX synthesis and final mix.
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
# ---- calm music bed (user feedback on video #2: the old bed was tiring) ----
# No beat/pulse, no saw-wave pads, no noise rumble: soft sine pads that swell slowly, rare gentle notes, lots of space.
def soft_pad(t, notes, lpf=700, swell=18.0, depth=0.35, seed=0):
    r = np.random.default_rng(seed)
    x = np.zeros_like(t)
    for m in notes:
        f = NOTE(m); ph = r.random() * 6.28
        lfo = 1 - depth + depth * np.sin(2 * np.pi * t / (swell * (0.8 + 0.4 * r.random())) + ph)
        x += (np.sin(2 * np.pi * f * t + ph) + 0.12 * np.sin(4 * np.pi * f * t + ph)) * lfo
    return lp(x / len(notes), lpf, 2)

def soft_note(f, d=4.0, vel=1.0):
    t = t_(d)
    x = (np.sin(2 * np.pi * f * t) + 0.18 * np.sin(4 * np.pi * f * t) + 0.05 * np.sin(6 * np.pi * f * t))
    env = (1 - np.exp(-t * 18)) * np.exp(-t * 1.1)          # soft attack, long gentle decay
    return lp(x * env * vel, 1600, 2)

def sparse_notes(n, scale, gap=(3.0, 5.5), vel=0.5, seed=0, start=1.5):
    r = np.random.default_rng(seed); x = np.zeros(n); tt = start
    while tt < n / SR:
        m = scale[r.integers(len(scale))]
        place(x, soft_note(NOTE(m), 4.5, vel * (0.6 + 0.4 * r.random())), tt)
        tt += gap[0] + r.random() * (gap[1] - gap[0])
    return x

def track_A(n):  # calm suspense: low D-dorian pad, very rare soft "sonar" notes
    t = np.arange(n) / SR
    x = 0.9 * soft_pad(t, [50, 57, 62, 65], lpf=600, swell=20, seed=1) + 0.25 * np.sin(2 * np.pi * NOTE(38) * t) * (0.8 + 0.2 * np.sin(2 * np.pi * t / 23))
    x += sparse_notes(n, [74, 77, 81], gap=(9.0, 14.0), vel=0.18, seed=2, start=4.0)
    return reverb(x, 3.5, 0.45, 2)

def track_B(n):  # curious, open: D-lydian pad + gentle pentatonic notes
    t = np.arange(n) / SR
    x = 0.9 * soft_pad(t, [50, 57, 64, 68], lpf=800, swell=16, seed=3)
    x += sparse_notes(n, [62, 64, 66, 69, 71, 74], gap=(2.6, 4.2), vel=0.28, seed=4)
    return reverb(x, 3.2, 0.45, 3)

def track_C(n):  # history: warm low pad + slow soft piano, barely-there crackle
    t = np.arange(n) / SR
    x = 0.8 * soft_pad(t, [45, 52, 57, 60], lpf=550, swell=22, seed=5)
    x += sparse_notes(n, [57, 60, 62, 64, 69], gap=(3.2, 5.0), vel=0.3, seed=6)
    # no crackle layer (video #3: the user asked for a perfectly clean background)
    return lp(reverb(x, 3.0, 0.4, 4), 2200)

def track_D(n):  # reflection: warm open D major add9 pad + soft high notes
    t = np.arange(n) / SR
    x = 0.9 * soft_pad(t, [50, 54, 57, 64], lpf=900, swell=18, seed=7)
    x += sparse_notes(n, [66, 69, 71, 74, 76], gap=(3.0, 4.8), vel=0.26, seed=8)
    return reverb(x, 3.8, 0.5, 5)

# which track per scene (cold open = calm suspense; chapters assigned as the video is built)
def which(sid):
    k = int(sid[1:])
    if 17 <= k <= 26 or 41 <= k <= 68: return "B"   # curious science chapters
    if 91 <= k <= 105: return "C"                    # history / humans
    if k >= 114: return "D"                          # reflection ending
    return "A"                                       # tension: cold open, hunt, survival, mysteries

# ---------------------------------------------------------------- word triggers (mirrors lib.tsx, Arabic)
DIAC = re.compile(r"[\u064B-\u0652\u0670\u0640]")
AMAP = str.maketrans({"ڨ": "ق", "أ": "ا", "إ": "ا", "آ": "ا", "ٱ": "ا", "ة": "ه", "ى": "ي", "ؤ": "و", "ئ": "ي", "گ": "ق", "ڤ": "ف"})
def norm(s): return re.sub(r"[^\u0621-\u064A0-9a-z]", "", DIAC.sub("", s).translate(AMAP).lower())
PRE = ["", "و", "ف", "ب", "ل", "ال", "وال", "بال", "فال", "لل", "ول", "وب", "ك"]
def match(tok, k): return any(tok == p + k for p in PRE) or (len(k) >= 4 and tok.startswith(k))
def at(sid, word, nth=1):
    sc = SC[sid]; k = norm(word)
    hits = [w for w in T["words"] if sc["start"] - 0.2 <= w["s"] < sc["end"] and match(w.get("n") or norm(w["w"]), k)]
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
# --- Cold open: the sleeping seal
cue(at("S03", "تنام") + 0.2, "bubbles", -2, False)                 # seal settles in the water
cue(at("S04", "وڨلبك") + 0.2, "heartbeat", -2, False)             # slow heart
cue(at("S05", "صحيح"), "tick")                                    # stamp
cue(st("S05") + 0.4, "swish", 0, False)                           # the seal darts around
cue(at("S06", "شي") + 0.05, "thud", -2)                           # something in the dark (eye glint)
cue(at("S09", "بالك"), "paper", 0, False)                         # pinned card
# --- Intro
cue(st("S10") - 0.3, "whoosh", 0, False)
cue(at("S10", "ينط") + 0.3, "splash", 0, False)                   # great white breach
cue(at("S10", "الماكو"), "swish", 0, False)                       # mako streak
cue(at("S13", "الكهربا"), "tick")
cue(at("S14", "فقمات"), "sonar", -3)                              # x-ray lock
cue(at("S15", "غرينلاند"), "thud", -2)                            # title reveal
# --- Size & speed
cue(st("S17") - 0.3, "whoosh", 0, False)
for w in ["ثلاثة", "رجال", "ممددين"]: cue(at("S17", w), "tick", -4)
cue(at("S18", "أثڨل") + 0.2, "thud", -3)                          # seesaw drops
cue(at("S22", "أجهزة"), "sonar", -3)                              # tags
cue(at("S22", "جزر"), "tick")                                     # map pin
cue(at("S23", "كيلو"), "tick")
cue(at("S25", "أڨل"), "tick")
# --- What does it eat / the hunt
cue(st("S27") - 0.3, "whoosh", 0, False)
cue(at("S28", "بطون"), "sonar", -3)
for w in ["رنة", "حصان", "دب"]: cue(at("S29", w), "tick")
cue(at("S30", "هالحيوانات"), "bubbles", -2, False)                # carcass sinks
cue(at("S31", "عشا") - 0.2, "jaw", -2)
cue(at("S32", "الفقمات"), "sonar", -4)
cue(at("S32", "طازج"), "paper", 0, False)                         # stamp
cue(at("S33", "تسبح"), "swish", 0, False)
cue(at("S35", "إنت"), "heartbeat_once", 0, False)
cue(at("S38", "فجأة"), "thud", -2)                                # the mouth opens
cue(at("S38", "ينسحب"), "rush", 0, False)                         # suction
cue(at("S39", "فرضية"), "paper", 0, False)
cue(at("S40", "تدري"), "thud", -5)
# --- Senses
cue(st("S41") - 0.3, "whoosh", 0, False)
cue(at("S43", "يحس"), "sonar", -4)
cue(at("S45", "إيجار"), "paper", 0, False)
cue(at("S47", "سليمة"), "tick")
cue(at("S49", "علامات"), "tick")
for w in ["يشمك", "ويحس", "ويشوفك"]: cue(at("S50", w), "tick", -4)
# --- Age & genome
cue(st("S52") - 0.3, "whoosh", 0, False)
cue(at("S52", "عمره"), "thud", -3)
cue(at("S54", "عدسة"), "tick")
cue(at("S55", "بالكربون"), "sonar", -4)
cue(at("S56", "التجارب"), "thud", -6)
cue(at("S58", "عمره") + 1.6, "tick")                              # counter lands on 390
cue(at("S60", "أعلى"), "strike", 0, False)
cue(at("S61", "انولد"), "tick")
cue(at("S66", "ستة"), "tick")
cue(at("S67", "فريڨ"), "tick", -3)
cue(at("S68", "أدلة"), "tick", -3)
# --- Humans & survival
cue(st("S69") - 0.3, "whoosh", 0, False)
cue(at("S70", "مؤكد"), "thud", -2)
cue(at("S71", "رواية"), "paper", 0, False)
cue(at("S72", "تأكد"), "paper", 0, False)
cue(at("S74", "سانت"), "tick")
cue(at("S76", "هجوم"), "tick", -3)
cue(st("S77") - 0.3, "whoosh", 0, False)
cue(at("S77", "غواص"), "bubbles", -2, False)
for w in ["اضربه", "تظاهر", "اسبح"]: cue(at("S78", w), "tick")
cue(at("S81", "الضربة"), "bump", 0)                               # the punch
cue(at("S82", "بتعطيه"), "strike", 0, False)
cue(at("S84", "جسم"), "heartbeat", -3, False)
cue(at("S85", "تتظاهر", 2), "strike", -2, False)
cue(at("S87", "طلعت"), "bubbles", -2, False)
cue(at("S88", "يلحڨهم"), "strike", -2, False)
for w in ["واجهه", "زميلك", "وراڨبه", "واطلع"]: cue(at("S89", w), "tick", -3)
cue(at("S90", "اطلع") + 0.3, "splash_small", 0, False)
# --- The real danger: us
cue(st("S91") - 0.3, "whoosh", 0, False)
cue(at("S92", "مو"), "strike", 0, False)
cue(at("S92", "إحنا"), "thud", -2)
cue(at("S95", "ثلاثة"), "tick")
cue(at("S97", "خمسة"), "tick")
cue(at("S99", "معرض"), "tick", -2); cue(at("S99", "انمنع"), "tick", -2)
cue(at("S101", "ينرمي") + 0.9, "splash", -2, False)              # thrown overboard
cue(at("S102", "سام"), "thud", -5)
cue(at("S105", "مرة"), "tick")
# --- Still unknown / ending
cue(st("S106") - 0.3, "whoosh", 0, False)
cue(at("S107", "عشرة"), "tick")
cue(at("S108", "بيليز"), "sonar", -4)
cue(st("S111") - 0.3, "whoosh", -4, False)
cue(at("S112", "حق"), "paper", 0, False)
cue(at("S113", "تدري"), "thud", -5)
MUSIC_DIPS = []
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
gain["D"] *= 10 ** (1 / 20)  # lift D slightly
music = sum(tracks[k] * gain[k] for k in tracks)
# fade in 2 s, fade out last 3 s
music[: 2 * SR] *= np.linspace(0, 1, 2 * SR)
fo = int((END - 3) * SR); music[fo:int(END * SR)] *= np.linspace(1, 0, int(END * SR) - fo); music[int(END * SR):] = 0
BED_REL = -13.0     # calmer bed (user feedback): ≈ 13 dB under the voice RMS, still continuous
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
