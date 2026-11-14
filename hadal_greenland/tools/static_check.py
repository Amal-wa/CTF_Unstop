"""'No shot unchanged for more than 3 s' check that also works with smooth camera moves:
compare every frame with the frame 3 s later (downscaled grey); flag stretches where they are nearly identical.
usage: static_check.py <video.mp4> [window_s=3] [threshold=2.0 (mean abs diff, 0-255)]"""
import subprocess, sys
import numpy as np
v = sys.argv[1]; win = float(sys.argv[2]) if len(sys.argv) > 2 else 3.0; thr = float(sys.argv[3]) if len(sys.argv) > 3 else 2.0
fps = 4; w, h = 160, 90
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", v, "-vf", f"fps={fps},scale={w}:{h},format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32)
k = int(win * fps)
d = np.array([np.abs(fr[i + k] - fr[i]).mean() for i in range(len(fr) - k)])
bad = d < thr
runs, i = [], 0
while i < len(bad):
    if bad[i]:
        j = i
        while j < len(bad) and bad[j]: j += 1
        runs.append((i / fps, (j + k) / fps)); i = j
    else: i += 1
print(f"frames compared {len(d)}; median change over {win:.0f} s = {np.median(d):.1f}; min = {d.min():.2f}")
print(f"stretches unchanged for > {win:.0f} s (diff < {thr}): {len(runs)}", [f"{int(a//60)}:{a%60:04.1f}-{int(b//60)}:{b%60:04.1f}" for a, b in runs])
