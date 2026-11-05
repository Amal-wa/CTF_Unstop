# HADAL pipeline: commands, environment workarounds, lessons learned

## Environment (Claude Code cloud container)
- **Chrome:** Remotion cannot download its own browser. `remotion.config.ts` points to `/opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell` (on the user's Windows PC, delete that line).
- **Render speed:** ~4 fps at 1920×1080 with concurrency 4 → a 7–8 min video takes 60–90 min. Start it in the background, keep working on audio/thumbnail/texts meanwhile. feTurbulence filters (paper, grain) are the slowest scenes.
- **Whisper:** huggingface is blocked. `npm pack @skillninja/shortmovie-telop-model-p0` … `-p3`, concatenate `model.bin.part0..3`, verify with `model.sha256`, copy the json files next to it; run faster-whisper (int8, word_timestamps) on a 16 kHz wav read as a numpy array.
- **Stock sources (last checked):** Pixabay, Pexels, Freesound blocked (403); **Mixkit** and **Wikimedia Commons** reachable. Mixkit pages: `https://mixkit.co/free-stock-video/<query>/`, clip pages contain `https://assets.mixkit.co/videos/<id>/<id>-720.mp4` (Mixkit Stock Video Free License: commercial use OK, no attribution required; still list it in credits.txt). Download into its own scratch folder, look at a frame strip before using it, reject anything with people. Natural Earth (GitHub raw) works for maps.
- **Fonts:** google/fonts on GitHub raw works.

## Commands
```bash
python tools/timing.py analysis/voice_words_fixed.json analysis/scene_timing.json HADAL_<x>_script.md   # MIN_LAST=0 for "ends 1 s after the last word"
python tools/check_triggers.py video/src/timing.json video/src/scenes
npx remotion still src/index.ts S07 out.png --frame=120          # quick look at one scene
npx remotion render src/index.ts Main out/video_silent.mp4 --frames=0-1799 --concurrency=4 --crf=18 --muted   # first-minute checkpoint
ffmpeg -i v.mp4 -vf "scale=320:-1,select='gt(scene,0.08)',showinfo" -an -f null - 2>&1 | grep -o 'pts_time:[0-9.]*'   # longest-gap check
ffmpeg -nostats -i v.mp4 -vf "scale=480:-1,freezedetect=n=0.0008:d=3" -an -f null - 2>&1 | grep freeze_
```
Splicing a fixed range back in (re-render `--frames=a-b` first):
```bash
ffmpeg -i video_silent.mp4 -i fix.mp4 -filter_complex "[1:v]setpts=PTS-STARTPTS+a/30/TB[f];[0:v][f]overlay=eof_action=pass:enable='between(t,a/30-0.001,(b+0.5)/30)'[v]" -map "[v]" -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p video_fixed.mp4
```

## Bugs already hit (don't repeat)
- `WebkitBackgroundClip: "text"` with transparent colour renders as a solid grey bar in headless Chrome → animate the colour instead.
- Rich markup: a label starting with `~` (e.g. "~4,000 KM") was parsed as grey markup → markup only counts when the token both starts and ends with the delimiter.
- Flex containers collapse trailing spaces between markup spans → wrap text in `white-space: pre`.
- Never put a full-frame `Water kind="black"` (or any opaque full-frame layer) inside a component meant as an overlay — it hid an entire scene.
- A scene that is all flat colour with slow motion reads as frozen (freezedetect + viewer) → add visible movement (flow lines, larger subjects, stronger camera).
- Creature first drafts looked like a different species (bull shark drawn like a great white) → check the silhouette's defining features (snout shape, body depth) at thumbnail size before building scenes.
- Open mouths: a separate pale "beak" piece looks wrong; use a hinged lower jaw (clip body above/below a jaw line, rotate the lower part around the hinge), dark interior, upper triangular + lower narrow teeth.
- Prefix matching in `at()`: "watch" matched "watching".
- Freeze/rhythm complaints came from shots held 5 s; the 2–3 s beat rule fixes it.
- Instant wide↔close jumps every beat felt violent (video #2 feedback) → eased moves, zoom only goes in within a scene, dissolves between scenes. Always send a ~30 s motion preview before a full re-render when changing camera behaviour.
- The beat system must map framings to trigger words (`bySeg`), otherwise inserted beats shift every framing by one and close-ups land on the wrong subject.

## User preferences
- Answers in Arabic, short and simple; Windows → PowerShell commands only.
- Wants previews to watch progress; send stills/clips while building.
- Respects explicit stop words: "توقف" = stop now; continue only on "أكمل"/"continue".
- A git hook requires everything committed and pushed at the end of each turn (commit code/text only, never media).
