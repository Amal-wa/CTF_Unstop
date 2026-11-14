"""Split the raw Arabic script into numbered scenes [Sxx] (paragraphs; long ones split at sentence ends)."""
import re, sys
raw = open(sys.argv[1], encoding="utf-8").read().strip()
paras = [p.strip() for p in raw.split("\n\n") if p.strip()]
MAXW = 24
scenes = []
for p in paras:
    sents = [s.strip() for s in re.split(r"(?<=[^.][.؟?!])\s+", p) if s.strip()]
    cur = []
    for s in sents:
        if cur and len(" ".join(cur + [s]).split()) > MAXW:
            scenes.append(" ".join(cur)); cur = []
        cur.append(s)
    if cur: scenes.append(" ".join(cur))
out = ["# HADAL — قرش غرينلاند (Greenland shark) — numbered script", ""]
for i, s in enumerate(scenes, 1):
    out.append(f"`[S{i:02d}]` {s}")
    out.append("")
open(sys.argv[2], "w", encoding="utf-8").write("\n".join(out))
print(len(scenes), "scenes")
