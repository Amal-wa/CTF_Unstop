# HADAL — "Why You'd Never Want To Pick Up This Shell" (video #2)

Built with the `hadal-editing-style` skill (same style as video #1) plus the three fixes: 2–3 s rhythm, more SFX at −16 dB, no end screen.

| File | What it is |
|---|---|
| `HADAL_conesnail.mp4` | final video (1920×1080, 30 fps, H.264 CRF 18, AAC 192 k) — not in git (size) |
| `thumbnail.png` | engraved thumbnail ("DON'T / PICK IT UP..") |
| `chapters.txt`, `description.txt`, `credits.txt`, `sfx_log.txt` | upload texts, licenses, every SFX with time and scene |
| `HADAL_conesnail_script.md` | numbered script + fact sheet |
| `video/` | Remotion project — scenes in `video/src/scenes/ch1.tsx` (S01–S09), `ch2.tsx` (S10–S31), `ch3.tsx` (S32–S54) |
| `tools/` | timing, triggers, audio, gaps check, thumbnail |

## Rebuild on Windows (PowerShell)

```powershell
# voice: normalize, then cut the closing "watch this next" line (in the silence at 434.725 s)
ffmpeg -y -i input\voice.mp3 -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 48000 -ac 1 input\voice_norm.wav
python -c "import soundfile as sf, numpy as np; x,sr=sf.read('input/voice_norm.wav'); c=int(434.725*sr); f=int(0.03*sr); x[c-f:c]*=np.linspace(1,0,f); x[c:]=0; sf.write('input/voice_trimmed.wav',x,sr,subtype='PCM_16')"

# audio (original music + SFX), then master to -15 LUFS
pip install numpy scipy soundfile pillow
python tools\audio.py video\src\timing.json input\voice_trimmed.wav audio_out
ffmpeg -y -i audio_out\mix_raw.wav -af "loudnorm=I=-15:TP=-1.5:LRA=11,alimiter=limit=0.82:level=false" -ar 48000 audio_out\mix_master.wav

# footage: put the Mixkit clips from credits.txt in video\public\footage\ as S01.mp4, S06.mp4, S48.mp4, then
python tools\footage.py

# video (delete the Config.setBrowserExecutable line in video\remotion.config.ts on Windows)
cd video; npm install
npx remotion render src/index.ts Main out/video_silent.mp4 --concurrency=4 --crf=18 --muted
cd ..
ffmpeg -y -i video\out\video_silent.mp4 -i audio_out\mix_master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart HADAL_conesnail.mp4
python tools\gaps.py HADAL_conesnail.mp4        # longest gap between visual changes (must be ≤ 3.5 s)
```

## Thumbnail via image AI (optional upgrade)
> High-contrast black-and-white scratchboard / copper-plate engraving, close-up of pale sand at the waterline. A beautiful cone-shaped sea shell with a map-like mottled pattern lies center-right. A human hand reaches down from the top right, fingers about to touch it. Fine parallel engraved hatching, deep shadows, dramatic light from above, dark vignette. No colour, no text, 16:9.

Then add a thin glowing #20F0EC harpoon under the shell's front pointing up at the fingers, a hand-drawn #20F0EC arrow, and the text `DON'T` (white) / `PICK IT UP..` (#20F0EC) in Anton ~110 px top-left (`tools/thumbnail_cone.py` does all of this on top of any art).
