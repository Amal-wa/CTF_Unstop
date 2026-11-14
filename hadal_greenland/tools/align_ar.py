"""Align the numbered Arabic script to Whisper word timestamps (char-level), so every SCRIPT word gets a time.
usage: python3 align_ar.py voice_words.json HADAL_x_script.md out_words.json
Output words keep the script spelling (diacritics stripped) -> triggers in scenes use the script's words."""
import json, re, sys, difflib
DIAC = re.compile(r"[ً-ْٰـ]")
MAP = str.maketrans({"ڨ": "ق", "أ": "ا", "إ": "ا", "آ": "ا", "ٱ": "ا", "ة": "ه", "ى": "ي", "ؤ": "و", "ئ": "ي", "گ": "ق", "ڤ": "ف"})
def norm(s):
    s = DIAC.sub("", s).translate(MAP)
    return re.sub(r"[^ء-ي0-9a-z]", "", s.lower())
def plain(s):  # script word without diacritics/punctuation, original letters
    return re.sub(r"[^ء-ۿ0-9a-zA-Z]", "", DIAC.sub("", s))

W = json.load(open(sys.argv[1], encoding="utf-8"))
txt = open(sys.argv[2], encoding="utf-8").read()
scenes = re.findall(r"`\[S(\d+)\]`\s*(.+)", txt)
S = []  # (scene, raw word)
for sid, line in scenes:
    for w in line.split():
        if norm(w): S.append((f"S{sid}", w))
# whisper char stream with per-char time
wc, wt = [], []
for w in W:
    n = norm(w["w"])
    for k, ch in enumerate(n):
        wc.append(ch); wt.append(w["s"] + (w["e"] - w["s"]) * k / max(1, len(n)))
sc, sidx = [], []
for i, (_, w) in enumerate(S):
    for ch in norm(w):
        sc.append(ch); sidx.append(i)
sm = difflib.SequenceMatcher(None, "".join(sc), "".join(wc), autojunk=False)
ctime = [None] * len(sc)
for a, b, n in sm.get_matching_blocks():
    for k in range(n): ctime[a + k] = wt[b + k]
# word start = first matched char time (if the match is near the word start), else interpolate
first = {}
for ci, i in enumerate(sidx):
    if i not in first: first[i] = []
    first[i].append(ctime[ci])
starts = [None] * len(S); matched = 0
for i in range(len(S)):
    ts = first[i]; L = len(ts)
    good = [(k, t) for k, t in enumerate(ts) if t is not None]
    if len(good) >= max(1, L // 2):
        k, t = good[0]
        starts[i] = t - 0.06 * k; matched += 1
# monotonic + interpolate
last = -1
for i in range(len(S)):
    if starts[i] is not None and starts[i] < last: starts[i] = None
    if starts[i] is not None: last = starts[i]
known = [i for i in range(len(S)) if starts[i] is not None]
for i in range(len(S)):
    if starts[i] is None:
        a = max([k for k in known if k < i], default=None); b = min([k for k in known if k > i], default=None)
        if a is None: starts[i] = starts[b] - 0.3 * (b - i)
        elif b is None: starts[i] = starts[a] + 0.35 * (i - a)
        else: starts[i] = starts[a] + (starts[b] - starts[a]) * (i - a) / (b - a)
out = []
for i, (sid, w) in enumerate(S):
    e = starts[i + 1] if i + 1 < len(S) else W[-1]["e"]
    out.append({"w": plain(w), "n": norm(w), "s": round(starts[i], 3), "e": round(min(e, starts[i] + 1.2), 3), "sid": sid})
json.dump(out, open(sys.argv[3], "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(f"{len(S)} script words, {matched} matched directly ({100*matched/len(S):.0f}%), whisper words {len(W)}")
