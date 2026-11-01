"""Register real footage clips for the 5 slots. Put files in video/public/footage/ named S06.mp4, S10.mp4, S17.mp4, S21.mp4, S48.mp4
(optional trim: S06.mp4 + S06.trim containing the start second). Also registers video/public/logo.png for the end screen.
usage: python tools/footage.py   (run from the hadal_bullshark folder)"""
import json, os
root = os.path.join(os.path.dirname(__file__), "..", "video")
out = {}
for slot in ["S06", "S10", "S17", "S21", "S48"]:
    f = os.path.join(root, "public", "footage", f"{slot}.mp4")
    if os.path.exists(f):
        trim = os.path.join(root, "public", "footage", f"{slot}.trim")
        out[slot] = {"file": f"{slot}.mp4", "trimStart": float(open(trim).read()) if os.path.exists(trim) else 0}
if os.path.exists(os.path.join(root, "public", "logo.png")): out["__logo"] = True
json.dump(out, open(os.path.join(root, "src", "footage.json"), "w"), indent=1)
print("registered:", list(out) or "nothing")
