import sys, glob, os
from PIL import Image, ImageDraw
src, out, step = sys.argv[1], sys.argv[2], float(sys.argv[3])
fs = sorted(glob.glob(src + "/*.jpg")); cols, rows = 6, 4
for k in range(0, len(fs), cols*rows):
    chunk = fs[k:k+cols*rows]; im0 = Image.open(chunk[0]); w, h = im0.size
    sheet = Image.new("RGB", (cols*w, rows*h), "black"); d = ImageDraw.Draw(sheet)
    for i, f in enumerate(chunk):
        x, y = (i % cols)*w, (i//cols)*h; sheet.paste(Image.open(f), (x, y))
        t = (k+i)*step; d.text((x+4, y+4), f"{int(t//60)}:{t%60:04.1f}", fill="yellow")
    sheet.save(f"{out}_{k//(cols*rows):02d}.jpg", quality=80)
