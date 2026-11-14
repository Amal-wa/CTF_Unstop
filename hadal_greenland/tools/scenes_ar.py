"""Scene table from aligned script words -> video/src/timing.json  (start = first word - 0.15 s; last scene ends 1 s after last word)."""
import json, sys
words = json.load(open(sys.argv[1], encoding="utf-8"))
out = sys.argv[2]
cut_from = float(sys.argv[3]) if len(sys.argv) > 3 else None   # optional: drop words from this time (cut sentence)
if cut_from: words = [w for w in words if w["s"] < cut_from]
ids = []
for w in words:
    if w["sid"] not in ids: ids.append(w["sid"])
starts = {sid: min(w["s"] for w in words if w["sid"] == sid) for sid in ids}
scenes = []
for i, sid in enumerate(ids):
    s = 0.0 if i == 0 else round(starts[sid] - 0.15, 3)
    scenes.append({"id": sid, "start": s})
audio_end = max(w["e"] for w in words)
for i, sc in enumerate(scenes):
    sc["end"] = scenes[i + 1]["start"] if i + 1 < len(scenes) else round(audio_end + 1.0, 3)
    sc["dur"] = round(sc["end"] - sc["start"], 3)
json.dump({"scenes": scenes, "words": [{"w": w["w"], "n": w["n"], "s": w["s"], "e": w["e"]} for w in words], "audioEnd": audio_end},
          open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
for sc in scenes:
    f = "SHORT<1.5" if sc["dur"] < 1.5 else ("LONG>15" if sc["dur"] > 15 else "")
    print(f"{sc['id']} {sc['start']:8.2f} {sc['end']:8.2f} {sc['dur']:6.2f} {f}")
