---
name: hadal-editing-style
description: The HADAL YouTube channel's editing style and production pipeline for faceless "Why You'd Never Want To Meet A [creature]" explainer videos, built in Remotion with flat-vector animation, word-synced labels, cyan accent, original synthesized music/SFX and engraved thumbnails. Use this skill whenever the user (Amal) asks to make, edit, continue, preview, fix or re-render a HADAL video, a new creature/animal/ocean explainer "in the same style as before", Shorts cut from one of these videos, a HADAL thumbnail, or hands over an ElevenLabs narration + scene-numbered script (S01–S54) with an editing spec — even if they don't say "HADAL" or "skill".
---

# HADAL editing style

This skill freezes the editing system built and approved for HADAL video #1 (bull shark) and refined for video #2 (cone snail): what every frame should look like, how timing works, how audio is made, and the working process with its checkpoints. **When the user's spec for a new video conflicts with this skill, the spec wins for content, facts, colors and brand; this skill wins for style and pacing unless the spec explicitly overrides it.**

Talk to the user in Arabic, briefly and plainly (their own playbook asks for that), unless they write in another language in that turn.

## 1. Working process (keep the checkpoints)

1. **Inputs:** `voice.mp3` (ElevenLabs), the numbered script `[S01]…[S54]` with a fact sheet, and the editing spec. If the script is missing, say so and use the spec's CUEs; never invent facts.
2. **Project:** copy `assets/template/` to `<repo>/hadal_<creature>/video/`, copy `scripts/` to `hadal_<creature>/tools/`, `npm install`. Fonts are in `public/fonts` (Noto Sans Math: download from google/fonts on GitHub).
3. **Voice:** `ffmpeg -i input/voice.mp3 -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 48000 -ac 1 input/voice_norm.wav`, then transcribe with word timestamps (`scripts/transcribe.py`, see references/pipeline.md for the model download). Merge transcription splits (`anti` + `-venom`, `6` + `,000`). If the narration ends with "watch this next", cut that sentence in the silence before it (30 ms fade) — the channel has no end screen.
4. **Cues:** `python tools/timing.py words.json scene_timing.json script.md` matches the first 4 words of each scene in order; `start = first word − 0.15 s`; the last scene ends 1 s after the last word (`MIN_LAST=0`). Print the scene table; flag missing cues.
5. **Triggers:** every on-screen text is `"TEXT" @word` → `at("word")` inside the scene. Run `scripts/check_triggers.py` — every trigger must resolve. Beware prefix matching: `at("watch")` also matches "watching"; use `at("watch", 2)` or a neighbouring word.
6. **CHECKPOINT:** build and render only the **first minute** with full audio, send `preview_first_minute.mp4` with (a) the longest gap between visual changes, (b) the SFX list. **Stop and wait** for "continue"/"أكمل". When the user says "stop"/"توقف", stop immediately and wait; only do git housekeeping if a hook asks.
7. After approval: build the rest without changing the approved style → full render → QA (section 6) → deliver.
8. Commit code and small text files to the session branch and push; never commit media (mp4/wav/mp3, reference frames); GitHub rejects files > 100 MB anyway.

## 2. Look (style tokens — details in references/style_tokens.md)

- **Flat 2D vector**, near-black teal ocean (`#0A1D26` top → `#000406` bottom), vignette, two particle layers (tiny dots + soft bokeh), soft diagonal light rays in lit water. River/murky scenes use warm silt particles.
- **Accent cyan `#20F0EC`** (replaces the reference's red); secondary/HUD `#31D4CD`. **Never red**, not even for danger. Animals flat grey `#52575B` with a lighter top rim, fine vertical striation, soft countershaded belly, tiny dot eye.
- **Labels:** Archivo Black, UPPERCASE, +0.04 em tracking, off-white `#EEEAE0`; key labels cyan with an underline that wipes left→right. Main label ≈54 px bottom-center (y≈930); titles ≈44 px top-center (y≈92). Max 6 words, max 2 labels on screen (lists/charts exempt). Small captions: Poppins SemiBold. Markup: `{word}` = cyan, `~word~` = grey.
- **Recurring character YOU:** flat swimmer/hand/legs in skin `#A38D7E`, dark suit `#1E2A33`, cyan cap/strap; no face detail.
- **Data instead of talk:** Ruler, Meter, Counter, IconArray ("each icon = …"), BarCompare, maps (Natural Earth via `scripts/geo.py`), ListBuilder with strike-through, HUD (SonarSweep, HUDBrackets "LOCKED/TRACKING"), stamps, claim rows on the right (third row cyan).
- **History scenes:** parchment ink map (PaperFrame), paper props on a dark background, dusk cross-section, simple stick figures, generic book cover. No real book pages, mastheads or engravings.
- **Real footage:** 4–5 clips of 2–3 s at "proof" moments, graded (saturation −28 %, teal tint, vignette), no people, licensed (see references/pipeline.md). If none is reachable, show the flat-animation fallback inside `FootageSlot` and tell the user.

## 3. Rhythm and camera (user fixes #1, #4, #5 — top priority)

- A **visible change every 2–3 s**: reframe/close-up, pan, new element, or label switch. **No shot unchanged for more than 3 s.**
- Split any scene longer than 3.5 s into **beats ≈2.5 s**. Use `beatTimes(anchors, dur)` + `<BeatCam bySeg …>` from `components/beats.tsx`: anchors are the trigger words, frames are given per anchor, extra beats are inserted automatically.
- **No abrupt camera jumps (fix #4):** reframes are eased camera moves of ≈0.7 s (built into BeatCam), never instant zoom jumps. Between scenes use the 0.35 s cross-dissolve in `Main.tsx`; content cuts inside a scene (e.g. footage → animation) stay hard cuts.
- **Zoom only goes IN within a scene (fix #5):** wide → closer → closer; once close, change by **panning** to another subject at the same zoom. Never zoom back out inside a scene — the next scene (after the dissolve) starts wide again. BeatCam enforces this (running maximum of the zoom, max 2.4×); for dark/low-contrast scenes use `strong` (progressive push-in 1.0 → 1.85 + pans).
- Snappy text: label in **150 ms**, out **100 ms**, pop-ins **150 ms**; slow push ≤ 5 % inside each beat; labels grow ~6 % while held.
- After rendering run `scripts/static_check.py video.mp4 3 2.0` (compares every frame with the frame 3 s later; must report 0 unchanged stretches). Scene-cut detectors (`gaps.py`, `select=gt(scene,…)`) only count hard cuts, so they no longer measure this smooth-camera style; use them only as a secondary number and say so.

## 4. Sound (user fix #2)

- Voice first. Continuous **calm** original music bed (no beat, soft sine pads, rare gentle notes — the old pulsing bed gave viewers a headache; see references/audio.md), ≈13 dB under the voice RMS, 4 dB sidechain duck, 2 s crossfades, fade in 2 s / out 3 s.
- **Every SFX named in the spec is mandatory** — synthesize it if no file exists, never skip silently. Add SFX only for physical actions, end of a counter/bar, chapter transitions (`whoosh`) and big reveal lines (`thud`). No SFX on ordinary label pop-ins, no constant SFX beds. About one SFX every 5–10 s, never stacked.
- SFX level **−16 dB**, ducked **4 dB** under the voice. Write `sfx_log.txt` (time, scene, name, level).
- Master: two-pass `loudnorm` to **−15 LUFS** (allowed −14…−16), then `alimiter=limit=0.76`; re-check the true peak on the final AAC file (≤ −1.5 dBTP).

## 5. No end screen (user fix #3)

No "THANKS FOR WATCHING" layout, no WATCH NEXT box, no logo/profile. The video ends on a normal story scene in beats (e.g. creature alone → close detail → wave/drift → slow fade to black), with a small bottom-center "WHICH CREATURE NEXT?" on the question. The last scene ends 1 s after the last word.

## 6. QA before delivery

- Scene table (start/end/duration), missing cues, scenes < 1.5 s or > 15 s.
- `static_check.py` (section 3) → 0 unchanged stretches, and `freezedetect=n=0.0008:d=3` → must find nothing.
- 8 stills at 5–95 % next to matching reference frames (diver, data viz, HUD, history…): fix anything less like the reference (label size, colours, line weight, motion).
- Legibility, 90 % safe area, no empty-box glyphs, loudness numbers.
- Re-render only broken frame ranges, then splice with `overlay=enable='between(t,a,b)'` (use **t**, not n) and re-mux.

## 7. Deliverables

`HADAL_<creature>.mp4` (1920×1080, 30 fps, H.264 CRF 18, AAC 192 k), `thumbnail.png`, `chapters.txt` (first at 0:00, merge chapters < 10 s, "Cold open" → "Intro"), `description.txt` (spec text + chapters + sources), `credits.txt` (every music/SFX/footage/font/map source + license), `sfx_log.txt`, `README.md` with **PowerShell** commands (the user is on Windows). Optional on request: 3 vertical Shorts (`src/Short.tsx`: hook title, 1080×608 video band, word-by-word captions with the current word cyan, each < 60 s and ending on a full sentence).

## 8. Thumbnail

High-contrast black-and-white engraving/scratchboard with **cyan as the only colour**: tiny human (≈6 % of height) + huge creature, a hand-drawn cyan arrow, 2–3 heavy condensed words (Anton ~110 px) top-left — first line white, second cyan, preferably addressing YOU ("IT'S UNDER YOU.."). `scripts/thumbnail.py` renders an engraving from a grey creature layer rendered by Remotion; offer 2–3 text variants with a small-size preview, and give an image-AI prompt (art without text) if the code version is weak.

## 9. Lessons learned (avoid repeating these bugs)

Read references/pipeline.md before building — it lists the environment workarounds (headless Chrome path, blocked stock sites, Whisper model from npm) and the bugs already hit: CSS `background-clip:text` renders as a grey bar in headless Chrome; `~` at the start of a label was parsed as grey markup; the shark's open mouth must be a hinged lower jaw with a dark interior and two tooth rows; a full-frame overlay inside a component hid a whole scene; a flat flood scene read as a freeze.
