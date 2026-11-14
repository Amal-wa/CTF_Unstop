"""Longest gap between visual changes (video #2 Fix 1). usage: gaps.py <video.mp4> [threshold=0.08] [max_gap=3.5]"""
import re, subprocess, sys
v = sys.argv[1]; thr = float(sys.argv[2]) if len(sys.argv) > 2 else 0.08; mx = float(sys.argv[3]) if len(sys.argv) > 3 else 3.5
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", v], capture_output=True, text=True).stdout)
out = subprocess.run(["ffmpeg", "-nostats", "-i", v, "-vf", f"scale=480:-1,select='gt(scene,{thr})',showinfo", "-an", "-f", "null", "-"], capture_output=True, text=True).stderr
ts = [0.0] + [float(x) for x in re.findall(r"pts_time:([0-9.]+)", out)] + [dur]
gaps = sorted(((b - a, a, b) for a, b in zip(ts, ts[1:])), reverse=True)
print(f"{len(ts) - 2} visual changes in {dur:.1f} s; median gap {sorted(g[0] for g in gaps)[len(gaps)//2]:.2f} s")
print("longest gaps:", ", ".join(f"{g:.2f}s ({int(a//60)}:{a%60:04.1f}–{int(b//60)}:{b%60:04.1f})" for g, a, b in gaps[:5]))
bad = [g for g in gaps if g[0] > mx]
print("OVER", mx, "s:", len(bad), [f"{a:.1f}-{b:.1f}" for _, a, b in bad])
