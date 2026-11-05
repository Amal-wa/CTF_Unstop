"""Engraved thumbnail for the cone snail video (B&W + cyan only).
usage: thumbnail_cone.py <shell.png> <hand.png> <fonts_dir> <out.png> [white line] [cyan line]"""
import sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

SHELL, HAND, FONTS, OUT = sys.argv[1:5]
L1 = sys.argv[5] if len(sys.argv) > 5 else "DON'T"
L2 = sys.argv[6] if len(sys.argv) > 6 else "PICK IT UP.."
W, H = 1280, 720
CYAN = (32, 240, 236)
y, x = np.mgrid[0:H, 0:W].astype(np.float32)

def layer(p):
    a = np.asarray(Image.open(p).convert("RGBA")).astype(np.float32) / 255
    return a[..., 0], a[..., 3]

# ---- luminance: pale sand with ripples, a thin strip of water at the top (waterline)
WL = 95 + 6 * np.sin(x / 70)
ripple = 0.06 * np.sin((y + 18 * np.sin(x / 140)) / 22)
L = np.where(y < WL, 0.55 + 0.25 * (y / 95), 0.86 + ripple - 0.25 * np.clip((y - 500) / 400, 0, 1))
gs, a_s = layer(SHELL)
gh, a_h = layer(HAND)
lit = np.clip(1.1 - (y - 300) / 600, 0.45, 1.0)
L = L * (1 - a_s) + a_s * np.clip((gs ** 2.2) * 1.15 * lit, 0, 1)
L = L * (1 - a_h) + a_h * np.clip(gh * 1.05 * lit + 0.05, 0, 1)
# soft shadows under the shell and the hand
sh = np.asarray(Image.fromarray((a_s * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14))).astype(np.float32) / 255
sh = np.roll(np.roll(sh, 16, 0), 10, 1)
L = L * (1 - 0.45 * sh * (1 - a_s))

# ---- engraving line screens (direction follows each form)
ang = math.radians(-8)
v = -x * math.sin(ang) + y * math.cos(ang); u = x * math.cos(ang) + y * math.sin(ang)
ph_shell = (v + 7 * np.sin(u / 80)) / 4.2
fx, fy = -0.469, 0.883                       # finger direction of the hand (rot 208°)
ph_hand = (x * fx + y * fy + 6 * np.sin((x * fy - y * fx) / 30)) / 5.5
ph_sand = (y + 8 * np.sin(x / 90) + 4 * np.sin(x / 31)) / 7.0
ph_water = y / 6.0
ph = np.where(a_h > 0.5, ph_hand, np.where(a_s > 0.5, ph_shell, np.where(y < WL, ph_water, ph_sand)))
screen = 0.5 + 0.5 * np.cos(2 * np.pi * ph)
ink = np.clip((screen - L) / 0.12 + 0.5, 0, 1)
img = (1 - ink) * 255
for a in (a_s, a_h):
    edge = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.FIND_EDGES)).astype(np.float32) / 255
    img = np.minimum(img, 255 * (1 - np.clip(edge * 3, 0, 1)))
img[np.abs(y - WL) < 1.5] = 30

# vignette
r = np.sqrt(((x - W / 2) / (W * 0.62)) ** 2 + ((y - H * 0.5) / (H * 0.62)) ** 2)
img = img * np.clip(1.25 - r * 0.9, 0.12, 1)
im = Image.fromarray(img.clip(0, 255).astype(np.uint8)).convert("RGB")

# ---- glowing cyan harpoon from under the shell's front, pointing up at the fingers
glow = Image.new("RGB", (W, H), (0, 0, 0)); g = ImageDraw.Draw(glow)
hx0, hy0, hx1, hy1 = 1088, 452, 1022, 300
g.line([hx0, hy0, hx1, hy1], fill=CYAN, width=16)
glow = glow.filter(ImageFilter.GaussianBlur(10))
im = Image.fromarray(np.clip(np.asarray(im).astype(np.int32) + np.asarray(glow).astype(np.int32), 0, 255).astype(np.uint8))
d = ImageDraw.Draw(im)
d.line([hx0, hy0, hx1, hy1], fill=CYAN, width=6)
an = math.atan2(hy1 - hy0, hx1 - hx0)
for da in (2.6, -2.6):
    d.line([hx1, hy1, hx1 + 22 * math.cos(an + da), hy1 + 22 * math.sin(an + da)], fill=CYAN, width=6)
for k in (0.35, 0.55):  # barbs
    bx, by = hx0 + (hx1 - hx0) * (1 - k * 0.3), hy0 + (hy1 - hy0) * (1 - k * 0.3)
    d.line([bx, by, bx + 14 * math.cos(an + 2.4), by + 14 * math.sin(an + 2.4)], fill=CYAN, width=4)

# ---- hand-drawn cyan arrow pointing at the harpoon
pts = []
for i in range(40):
    s = i / 39
    pts.append((640 + (1000 - 640) * s + 6 * math.sin(s * 8), 360 + 60 * math.sin(s * math.pi * 0.9) - 10 * s))
d.line(pts, fill=CYAN, width=10, joint="curve")
ex, ey = pts[-1]; px, py = pts[-6]; an = math.atan2(ey - py, ex - px)
for da in (2.5, -2.5):
    d.line([ex, ey, ex + 32 * math.cos(an + da), ey + 32 * math.sin(an + da)], fill=CYAN, width=10)

# ---- text
f = ImageFont.truetype(f"{FONTS}/Anton-Regular.ttf", 112)
for txt, pos, col in [(L1, (46, 26), (242, 242, 242)), (L2, (46, 150), CYAN)]:
    d.text(pos, txt, font=f, fill=col, stroke_width=6, stroke_fill=(0, 0, 0))
im.save(OUT)
print("saved", OUT)
