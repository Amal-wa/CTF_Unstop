# HADAL — "Why You'd Never Want To Meet A Bull Shark"

| File | What it is |
|---|---|
| `style_notes.md` | Step A: study of the reference video's style |
| `HADAL_bullshark.mp4` | final video (1920×1080, 30 fps, H.264 CRF 18, AAC 192 kbps). Not in git (size); produced by the steps below |
| `thumbnail.png` | 1280×720 engraved-style thumbnail |
| `chapters.txt`, `description.txt`, `credits.txt` | upload texts and licenses |
| `video/` | Remotion project (all scenes in `video/src/scenes/ch1..ch8.tsx`) |
| `tools/` | transcription, scene timing, map generation, audio synthesis, thumbnail |
| `analysis/scene_timing.json` | scene table (S01–S54) matched to the narration |

## Rebuild on Windows (PowerShell)

Needs Node.js 18+, ffmpeg, and Python 3.

```powershell
# 1. inputs: copy the narration here
New-Item -ItemType Directory -Force input | Out-Null
Copy-Item C:\path\to\voice.mp3 input\voice.mp3
ffmpeg -y -i input\voice.mp3 -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 48000 -ac 1 input\voice_norm.wav

# 1b. the closing line "And if you want another one like this, watch this next." is cut from the narration
#     (cut at 462.165 s, in silence, 30 ms fade); the build uses input\voice_trimmed.wav
python -c "import soundfile as sf; x,sr=sf.read('input/voice_norm.wav'); c=int(462.165*sr); f=int(0.03*sr); import numpy as np; x[c-f:c]*=np.linspace(1,0,f); x[c:]=0; sf.write('input/voice_trimmed.wav',x,sr,subtype='PCM_16')"

# 2. (only if the narration changed) transcribe + match scene cues
pip install faster-whisper numpy scipy soundfile pillow
ffmpeg -y -i input\voice_norm.wav -ar 16000 analysis\voice16k.wav
python tools\transcribe.py analysis\voice16k.wav analysis\voice_words.json   # edit the model path inside for your machine
python tools\timing.py analysis\voice_words.json analysis\scene_timing.json
python tools\check_triggers.py video\src\timing.json video\src\scenes

# 3. audio (original music + SFX + mix), then master to -15 LUFS / -1.5 dBTP
python tools\audio.py video\src\timing.json input\voice_trimmed.wav audio_out
ffmpeg -y -i audio_out\mix_raw.wav -af "loudnorm=I=-15:TP=-1.5:LRA=11,alimiter=limit=0.82:level=false" -ar 48000 audio_out\mix_master.wav

# 4. video
cd video
npm install
# on Windows delete the Config.setBrowserExecutable(...) line in remotion.config.ts (it points to a Linux path)
npx remotion render src/index.ts Main out/video_silent.mp4 --concurrency=4 --crf=18 --codec=h264 --muted
cd ..

# 5. mux
ffmpeg -y -i video\out\video_silent.mp4 -i audio_out\mix_master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart HADAL_bullshark.mp4
```

Preview/edit one scene live: `cd video; npx remotion studio`, then pick `S01`…`S54` or `Main`.

## Adding real footage (5 slots)

The build environment could not reach Pixabay or Pexels, so S06, S10, S17, S21 and S48 currently show flat animated stand-ins.
To use real clips, download each one (Pexels or Pixabay license, **no people**), save it as `video\public\footage\<slot>.mp4`, optionally put the start second in `<slot>.trim`, then:

```powershell
python tools\footage.py        # registers the clips (and video\public\logo.png if present)
# then re-run step 4 and 5
```

| Slot | Needed | Search |
|---|---|---|
| S06 (2–3 s) | a shark in clear open blue water | https://www.pexels.com/search/videos/shark%20underwater/ · https://pixabay.com/videos/search/shark/ |
| S10 (2–3 s) | a bull shark (only label it if the source confirms the species) | https://pixabay.com/videos/search/bull%20shark/ · https://www.pexels.com/search/videos/bull%20shark/ |
| S17 (≈1.8 s) | aerial of a muddy brown river | https://www.pexels.com/search/videos/muddy%20river%20aerial/ |
| S21 (≈2 s) | big brown river aerial (Mississippi or any) | https://pixabay.com/videos/search/mississippi%20river/ |
| S48 (≈2.4 s) | aerial of an estuary / river mouth | https://www.pexels.com/search/videos/river%20delta%20aerial/ |

Add each clip to `credits.txt` (source URL, author, license).

## Music / SFX

All music and SFX are **original and generated in code** (`tools/audio.py`). Pixabay, Freesound and Mixkit were blocked in the build environment.
This avoids any licensing or Content ID risk. To use downloaded tracks instead, replace `track_A…track_D` with `sf.read(...)` of the files and list them in `credits.txt`.

## Thumbnail via image AI (optional upgrade)

`thumbnail.png` is generated in code (`tools/thumbnail.py`). For a richer engraving, regenerate the art with an image AI and keep the text and arrow:

> High-contrast black and white scratchboard / copper-plate engraving illustration, cross-section of a calm brown river. At the very top, the water surface with a tiny human swimmer (about 6% of image height), head above water, legs dangling below the surface. Below, filling the lower 60% of the frame, a huge bull shark (stocky body, short blunt rounded snout, small eyes, large triangular first dorsal fin) rising slowly toward the swimmer from the dark depths. Fine parallel engraved hatching lines, deep black shadows, dramatic light from above, heavy dark vignette. No color at all, no text, 16:9.

Then add `IT'S IN` (white) / `THE RIVER..` (#20F0EC) in a heavy condensed font (Anton, about 110 px) top-left, plus a hand-drawn #20F0EC arrow pointing at the swimmer.
