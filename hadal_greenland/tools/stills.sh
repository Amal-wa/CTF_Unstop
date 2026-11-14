#!/bin/bash
# usage: stills.sh out.png "S07:45" "S10:100" ...   (renders each still at 960x540 and tiles 2 per row)
out=$1; shift
cd "$(dirname "$0")/../video"
mkdir -p out/st; rm -f out/st/*.png
rm -rf out/bundle; npx remotion bundle src/index.ts --out-dir out/bundle --log=error >/dev/null 2>&1
i=0
for spec in "$@"; do
  id=${spec%%:*}; fr=${spec##*:}
  npx remotion still out/bundle $id out/st/$(printf %02d $i)_${id}_$fr.png --frame=$fr --scale=0.5 --log=error &
  i=$((i+1)); if (( i % 4 == 0 )); then wait; fi
done; wait
python3 - "$out" <<'PY'
import sys,glob
from PIL import Image, ImageDraw
fs=sorted(glob.glob('out/st/*.png')); ims=[Image.open(f) for f in fs]
w,h=ims[0].size; S=Image.new('RGB',(w*2,(h+20)*((len(ims)+1)//2)),'white')
for k,(f,im) in enumerate(zip(fs,ims)):
    x,y=(k%2)*w,(k//2)*(h+20); ImageDraw.Draw(S).text((x+4,y+3),f.split('/')[-1],fill='black'); S.paste(im,(x,y+20))
S.save(sys.argv[1])
PY
