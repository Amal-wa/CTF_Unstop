# HADAL bull shark: 3 Shorts (1080×1920, under 60 s)

| File | Length | Source (main video) | Hook title |
|---|---|---|---|
| HADAL_bullshark_Short1.mp4 | 0:44 | 0:00–0:33 + 3:59.7–4:11 (cold open → bump-and-bite) | SOMETHING JUST BUMPED YOUR LEG.. |
| HADAL_bullshark_Short2.mp4 | 0:56 | 2:41–3:37 (Mississippi → Amazon → Nicaragua → golf course) | THIS SHARK SWIMS UP RIVERS |
| HADAL_bullshark_Short3.mp4 | 0:48 | 5:27–6:16 (survival game) | A BULL SHARK BUMPS YOU. WHAT DO YOU DO? |

Built by the `Short1..3` compositions in `video/src/Short.tsx` (segments + titles in `SHORTS`), audio cut from `audio_out/mix_master.wav`.
The mp4 files are not in git (size); rebuild:

```powershell
cd video
Copy-Item out\video_final.mp4 public\full.mp4
npx remotion render src/index.ts Short1 out/Short1_silent.mp4 --crf=18 --muted   # same for Short2, Short3
```
