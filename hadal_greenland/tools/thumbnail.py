"""Engraved / scratchboard-style thumbnail (B&W + one accent colour; video #3: dark red, Arabic RTL text top-right).
usage: thumbnail.py <shark_layer.png> <fonts_dir> <out.png> [white line] [cyan line]"""
import sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

SHARK, FONTS, OUT = sys.argv[1:4]
LINE1 = sys.argv[4] if len(sys.argv) > 4 else "IT'S IN"
LINE2 = sys.argv[5] if len(sys.argv) > 5 else "THE RIVER.."
W, H = 1280, 720
CYAN = (205, 24, 36)  # accent (dark red for the Greenland-shark video)
y, x = np.mgrid[0:H, 0:W].astype(np.float32)
SURF = 150 + 3 * np.sin(x / 45)

# ---- luminance map
L = np.where(y < SURF, 0.97 - 0.10 * (y / 150), 0.0)
depth = np.clip((y - SURF) / (H - 150), 0, 1)
water = 0.34 * (1 - depth) ** 2.0 + 0.02
rays = sum(0.07 * np.exp(-(((x - 0.45 * (y - 150)) - c) / 38) ** 2) for c in [250, 520, 830, 1100]) * (1 - depth)
L = np.where(y < SURF, L, water + rays)

sh = np.asarray(Image.open(SHARK).convert("RGBA")).astype(np.float32) / 255
a = sh[..., 3]; g = sh[..., 0]
lit = np.clip(1.15 - (y - 300) / 420, 0.25, 1.0)          # light from above
L = L * (1 - a) + a * np.clip(g * 0.9 * lit, 0, 1)

# ---- engraving: line screens, oriented per region
ang = math.radians(-22)
v = -x * math.sin(ang) + y * math.cos(ang); u = x * math.cos(ang) + y * math.sin(ang)
ph_w = (y + 5 * np.sin(x / 60)) / 7.0
ph_s = (v + 9 * np.sin(u / 110)) / 6.0
ph_a = y / 9.0
ph = np.where(a > 0.5, ph_s, np.where(y < SURF, ph_a, ph_w))
screen = 0.5 + 0.5 * np.cos(2 * np.pi * ph)
ink = np.clip((screen - L) / 0.12 + 0.5, 0, 1)            # 1 = black ink
# cross-hatching in the deepest shadows
ph2 = (x + y * 0.4) / 6.0
ink = np.maximum(ink, np.where(L < 0.12, np.clip((0.5 + 0.5 * np.cos(2 * np.pi * ph2) - L * 3) / 0.2, 0, 1) * 0.9, 0))
img = (1 - ink) * 255

# crisp silhouette edge + surface line
edge = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.FIND_EDGES)).astype(np.float32) / 255
img = np.minimum(img, 255 * (1 - np.clip(edge * 2.5, 0, 1)))
img[np.abs(y - SURF) < 1.6] = 255

im = Image.fromarray(img.astype(np.uint8)).convert("RGB")
d = ImageDraw.Draw(im)

# ---- tiny swimmer (~6 % of height), head above the surface, legs dangling
sx, sy = 300, 150
d.ellipse([sx - 8, sy - 22, sx + 8, sy - 6], fill=(10, 10, 10))
d.line([sx - 26, sy + 2, sx + 26, sy + 2], fill=(10, 10, 10), width=5)
d.rectangle([sx - 6, sy - 6, sx + 6, sy + 16], fill=(10, 10, 10))
d.line([sx - 3, sy + 14, sx - 9, sy + 30], fill=(235, 235, 235), width=5)
d.line([sx + 3, sy + 14, sx + 7, sy + 28], fill=(235, 235, 235), width=5)
d.line([sx - 9, sy + 30, sx - 6, sy + 22 + 22], fill=(235, 235, 235), width=4)
d.line([sx + 7, sy + 28, sx + 11, sy + 22 + 20], fill=(235, 235, 235), width=4)

# ---- vignette
arr = np.asarray(im).astype(np.float32)
r = np.sqrt(((x - W / 2) / (W * 0.62)) ** 2 + ((y - H * 0.5) / (H * 0.62)) ** 2)
arr *= np.clip(1.25 - r * 0.85, 0.15, 1)[..., None]
im = Image.fromarray(arr.clip(0, 255).astype(np.uint8))
d = ImageDraw.Draw(im)

# ---- cyan hand-drawn arrow toward the swimmer
pts = []
for i in range(40):
    s = i / 39
    # quadratic bow from under the title down-left to the swimmer
    x0, y0, cx, cy, x1, y1 = 880, 330, 600, 330, 345, 190
    px = (1 - s) ** 2 * x0 + 2 * (1 - s) * s * cx + s * s * x1 + 4 * math.sin(s * 9)
    py = (1 - s) ** 2 * y0 + 2 * (1 - s) * s * cy + s * s * y1
    pts.append((px, py))
d.line(pts, fill=CYAN, width=10, joint="curve")
ex, ey = pts[-1]; px, py = pts[-6]; an = math.atan2(ey - py, ex - px)
for da in (2.5, -2.5):
    d.line([ex, ey, ex + 34 * math.cos(an + da), ey + 34 * math.sin(an + da)], fill=CYAN, width=10)

# ---- text (heavy condensed)
f = ImageFont.truetype(f"{FONTS}/Cairo.ttf", 118, layout_engine=ImageFont.Layout.RAQM)
try: f.set_variation_by_axes([1000, 0])
except Exception: pass
for txt, (rx, ty), col in [(LINE1, (1236, 0), (242, 242, 242)), (LINE2, (1236, 140), CYAN)]:
    w = d.textlength(txt, font=f, direction="rtl")
    d.text((rx - w, ty), txt, font=f, fill=col, stroke_width=7, stroke_fill=(0, 0, 0), direction="rtl")
im.save(OUT)
print("saved", OUT)
