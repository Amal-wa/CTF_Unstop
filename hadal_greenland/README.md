# HADAL — قرش غرينلاند (Greenland shark)

Arabic-narrated HADAL video (~11:07), built with Remotion in the HADAL editing style (flat vector, word-synced Arabic labels, accent colour **dark red #C3141F** as requested for this video).

## Files
| File | What |
|---|---|
| `HADAL_greenland.mp4` | final video 1920×1080, 30 fps, H.264 CRF 18, AAC 192k, −15 LUFS (not in git — media) |
| `thumbnail.png` (+ `thumbnail_alt2.png`, `thumbnail_alt3.png`) | engraved thumbnails, Arabic text |
| `chapters.txt`, `description.txt`, `credits.txt`, `sfx_log.txt` | YouTube texts and logs |
| `HADAL_greenland_script.md` | script split into scenes S01–S116 |
| `video/` | Remotion project (`src/scenes/ch1…ch8.tsx`) |
| `tools/` | alignment, audio synthesis, maps, thumbnail, QA scripts |

## Re-render on Windows (PowerShell)
```powershell
cd hadal_greenland\video
npm install
# delete the Config.setBrowserExecutable(...) line in remotion.config.ts first (it points to the cloud container's Chrome)
npx remotion studio                                   # preview / edit
npx remotion render src/index.ts Main out\video_silent.mp4 --crf=18 --muted
cd ..
ffmpeg -i video\out\video_silent.mp4 -i analysis\audio\mix_master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart HADAL_greenland.mp4
```

## Rebuild audio (PowerShell)
```powershell
cd hadal_greenland
python tools\audio.py video\src\timing.json input\voice_norm.wav analysis\audio
```
`input\voice_norm.wav` = the two ElevenLabs parts joined (0.45 s gap), denoised, loudness-normalised, last sentence ("وإذا عجبك الفيديو…") cut — the channel has no end screen.

## Notes
- Triggers: every on-screen label appears on its spoken word (`at("word")`), 831 triggers, all resolved.
- Real footage: 4 Mixkit clips (Arctic ice ×3, Iceland). No real Greenland-shark footage was reachable; shark shots are animated.
