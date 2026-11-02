# HADAL audio

`scripts/audio.py <timing.json> <voice_norm.wav> <outdir>` synthesizes everything from scratch (no samples → no licensing or Content ID risk) and writes `music_bed.wav`, `sfx.wav`, `mix_raw.wav`, `sfx_cues.txt`. Edit two places per video: `which(sid)` (the music map) and the cue list (`cue(time, name, gain_db, word_tied)`), using `at(sid, word, nth)` and `st(sid)` for times.

## Music (original, calm — user feedback on video #2: the old bed with a pulse and saw-wave pads was tiring)
No beat or pulse, no saw-wave/harsh pads, no noise rumble. Soft sine pads (`soft_pad`) that swell slowly, rare gentle notes (`soft_note` / `sparse_notes`), long reverb, nothing busy in 1–4 kHz.
| Track | Feel | Recipe in audio.py |
|---|---|---|
| A Tension | calm suspense | low D-dorian sine pad + very rare soft high "sonar" notes (every 9–14 s) |
| B Journey | curious, open | D-lydian pad + gentle pentatonic notes every 2.6–4.2 s |
| C History | old, somber | warm low pad + slow soft piano-like notes, barely-there crackle |
| D Reflection | calm, warm | open D add9 pad + soft high notes, +1 dB |
Bed ≈ 13 dB under the voice RMS (≈ 16 dB in pauses), 4 dB sidechain duck, 2 s crossfades, fade in 2 s / out 3 s. Limiter `alimiter=limit=0.76` keeps true peak ≤ −1.5 dB after AAC encoding.

## SFX (level −16 dB, ducked 4 dB under the voice; log every cue in sfx_log.txt)
| Name | Sound | Typical use |
|---|---|---|
| bump | 48→38 Hz thump + low noise, felt more than heard | contact, "bump" |
| thud | short low cinematic hit, no tail | reveal lines, big claims, bars topping out |
| whoosh | band-swept underwater noise 0.9 s | chapter transitions only |
| tick | dry 1.8 kHz click | ✓ marks, list items, counters (soft) |
| strike | marker scratch 1.8–5 kHz | strike-through |
| sonar | 1180 Hz ping + reverb | HUD lock-on |
| heartbeat | lub-dub 62 Hz | dread moments |
| splash / splash_small | noise bursts | splashes, jumps |
| jaw | thud + short crackles | bites/clamps (not gory) |
| paper | high-passed rustle | stamps, documents |
| bubbles | short rising chirps | underwater calm |
| rush | low-passed swell | floods, water movement |
| golf | swing + click | golf ball |
| prick | tiny sharp tick + short high whisper | stings |
| fire | very fast "thwip" (air release) | harpoon/dart firing |
| itch | soft granular tingling, very quiet | itching / creeping numbness |
| waves | gentle shoreline swells | beach scenes |
| pen | quill scratches | writing |
Rules: every SFX named in the spec is mandatory; otherwise only physical actions, end of counters/bars, chapter whooshes and reveal thuds; ~1 per 5–10 s, never stacked, never on a stressed word unless it is that word's SFX.

## Master
```bash
# pass 1: measure; pass 2: linear loudnorm + limiter → −15 LUFS, ≤ −1.5 dBTP
ffmpeg -i mix_raw.wav -af loudnorm=I=-15:TP=-1.5:LRA=11:print_format=json -f null -
ffmpeg -i mix_raw.wav -af "loudnorm=I=-15:TP=-1.5:LRA=11:measured_I=…:measured_TP=…:measured_LRA=…:measured_thresh=…:offset=…:linear=true,alimiter=limit=0.82:level=false" -ar 48000 -c:a pcm_s16le mix_master.wav
ffmpeg -i video_silent.mp4 -i mix_master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart HADAL_<creature>.mp4
```
Check with `ebur128=peak=true`: integrated −14…−16 LUFS, true peak ≤ −1.5 dB.
