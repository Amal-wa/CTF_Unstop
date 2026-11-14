"""Check every at("word", n) trigger in the scene files against the transcript (same normalisation as lib.tsx)."""
import json, re, glob, sys
T = json.load(open(sys.argv[1]))
NUMS = {"one":"1","two":"2","three":"3","four":"4","five":"5","six":"6","ten":"10","twelve":"12","thirteen":"13","seventeen":"17","hundred":"100","thousand":"1000"}
def norm(s):
    x = re.sub(r"[^a-z0-9']", "", s.lower().replace("’", "'")); x = re.sub(r"'s$", "", x); return NUMS.get(x, x)
scenes = {s["id"]: s for s in T["scenes"]}
missing, total = [], 0
for f in sorted(glob.glob(sys.argv[2] + "/ch*.tsx")):
    src = open(f).read()
    parts = re.split(r"export const (S\d\d): React\.FC", src)
    for i in range(1, len(parts), 2):
        sid, body = parts[i], parts[i+1]
        sc = scenes[sid]
        ws = [w for w in T["words"] if sc["start"] - 0.2 <= w["s"] < sc["end"]]
        for m in re.finditer(r'\bat\("([^"]+)"(?:,\s*(\d+))?\)', body):
            total += 1
            k, n = norm(m.group(1)), int(m.group(2) or 1)
            hits = [w for w in ws if norm(w["w"]) == k or (len(k) > 4 and norm(w["w"]).startswith(k))]
            if len(hits) < n: missing.append(f"{sid}: '{m.group(1)}' (#{n}) not found -> midpoint")
print(f"{total} triggers checked, {len(missing)} missing")
for x in missing: print("  " + x)
