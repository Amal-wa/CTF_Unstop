# YOUR MOVE — 60-second motivational video

Final video: `out/your_move.mp4` (1920×1080, 30 fps, 128 BPM soundtrack, 16 voiced speakers).

Fast-paced edit: beat-synced cuts with whip-pan blur, flash, zoom-through and RGB-glitch transitions,
kinetic word slams, and 16 animated characters lip-synced to offline AI voices (Kokoro TTS).
All lines are original writing (no quotes from real speeches), and all characters are fictional.

## Rebuild
```bash
pip install kokoro-onnx soundfile scipy numpy
# model files: kokoro-v1.0.int8.onnx + voices-v1.0.bin from
# https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0  (set KOKORO_DIR)
python3 voices.py     # lines.json -> out/voice_*.wav + out/voices.json (lip-sync envelopes)
python3 timeline.py   # beat-synced edit -> out/timeline.json / timeline.js
python3 mix.py        # music + SFX + voices with ducking -> out/audio.wav
node render.js        # Playwright + ffmpeg -> out/your_move.mp4
node render.js --stills 5,20,40   # preview frames
```
Edit `lines.json` to change what people say; everything else re-times automatically.
Fonts: Anton, Montserrat (OFL, see `fonts/`).
