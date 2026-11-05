# HADAL — style_notes.md (Step A: reference study)

Source: `reference.mp4` (1280×720, 30 fps, 9:59). Method: 1 frame / 2 s over the whole video + 1 fps over the first 60 s (16 contact sheets), 32 full-res stills, scene detection (`gt(scene,0.08)` and a finer `0.025` pass), word-level transcription (faster-whisper small, int8), pixel sampling (median of patches), per-frame label-region analysis at 30 fps.
All measurements below are converted to **our 1920×1080 frame** unless marked @720.

> Nothing from the reference (frames, audio, footage, wording) goes into our video. These notes describe *style only*.
> Brand swaps: their red → our cyan `#20F0EC`; their green (HUD/✓) → `#31D4CD`.

---

## 1. Palette (sampled)

| Role | Reference (sampled) | **HADAL value we will use** | Note |
|---|---|---|---|
| Deep/dark scene bg, top | `#091F2B` / `#081D26` | `#0A1D26` | spec `#0A1B22` ≈ OK |
| Deep/dark scene bg, middle | `#030B12` | `#04101A` | |
| Deep/dark scene bg, bottom | `#000305` / `#000204` | `#000406` | **darker than spec** (`#030D0F`) — reference goes almost pure black at the bottom |
| Open-water (lit) bg top / mid / bottom | `#3A697C` / `#12445B` / `#072635` | river version: `#3A3220` / `#2B2414` / `#0D0B06` | lit scenes are much brighter than spec; ocean scenes use the sampled blues |
| Vignette | strong, corners → near black | radial, corners −60% | always on |
| Animal body (dark scenes) | `#44484C` (sperm whale), `#3A3B3E` | **`#52575B`** | spec `#7E8488` is ~2× too bright vs. the reference |
| Animal body (lit scenes) | `#5B5752` | `#6B7074` | animals pick up scene light |
| Animal rim / edge highlight | `#536269` (1–3 px lighter edge, top side) | `#6E7A80` | the "outline" is a lighter rim, not a dark stroke |
| Animal belly | (whale: none) | `#8C9195` | for the shark's countershading; kept muted |
| Label text (white) | `#EEE9DE` / `#E7E7E0` (warm off-white) | `#EEEAE0` | spec `#F2F2F2` is slightly too cold |
| Secondary words in a label | `#8A8D8A` | `#8A8D8A` | reference greys out filler words inside a label |
| Accent (red) text | `#C84042`, underline `#C94949`, "WATCH NEXT" `#D63F40` | **`#20F0EC`** | brand swap |
| Accent tinted row bg | `#13090A` (red at ~10% over bg) | cyan at 10% over bg | |
| ✓ check / HUD green | `#52A977` (✓), `#3CB969` (HUD), `#41715D` (sweep line), `#62846E` (HUD text) | **`#31D4CD`** at 90% (✓/HUD), 45% (sweep), 55% (HUD text) | brand swap |
| HUD bg | `#000504` (black-green) | `#00080A` | |
| HUD lock brackets | red `#B33E4B` | cyan `#20F0EC` | |
| Chip / list-row box | `#05131D`, `#091116` at ~75% | `#06141C` at 75% | |
| End-screen bubble | `#1B2026` | `#1B2026` | |
| End-screen dashed box | `#636D73` (grey, not accent) | `#636D73` | only the "WATCH NEXT" word is accent |
| Diver | suit `#212F39`, tank `#C5C2C4`, fins `#C5991F` (yellow), torso stripe `#548D98` | suit `#1E2A33`, accent cap/strap `#20F0EC` | |
| Historical "dusk" scene | sky top `#3D454C` → horizon `#7A7262`; sea `#142A38` → `#01060C` | river variant: sky same, water `#2B2414` → `#0D0B06` | see §11 |
| Objects (bus, beak, brain, ship…) | natural muted colors (yellow bus, brown beak, pink brain, brown ship) | same idea, muted, **never red** | only animals are grey |

## 2. Typography

- **Headline/label font:** heavy, wide grotesque. Side-by-side test (`analysis/font_compare.png`): **Archivo Black** is the closest (W, G with spur, K, wide O). Montserrat Black is a close second but narrower. → **Archivo Black**, UPPERCASE, letter-spacing **+0.04 em**.
- **Small captions / UI text** (e.g. "measured underwater", "TRACKING: 00:41", end-screen bubble): a geometric sans that matches **Poppins SemiBold**, not Inter. → we use **Poppins SemiBold** (reference wins on style). Inter stays as a fallback.
- Symbols (≈ → × ~ ·): Noto Sans Math fallback; ✓ drawn as SVG.

**Sizes (cap height as % of frame height, measured @720 and converted):**

| Label type | Cap height | ≈ font-size @1080 | Example position |
|---|---|---|---|
| Main keyword label (accent, underlined) | 3.6 % | 54 px | bottom-center, baseline at y ≈ 88 % |
| Statement / title label (white) | 2.8–3.2 % | 42–46 px | top-center, y ≈ 6–8 % |
| Status chip (bottom-left, with ✓) | 3.1 % | 46 px | x 0–30 %, y ≈ 86 % |
| Claim-list rows | 2.3 % | 34 px | right side, rows at y 30 / 45 / 60 % |
| Data value (ruler "~16 M", "236 dB") | 2.8 % (ruler) – 5 % (meter) | 42–74 px | centered under the graphic |
| Single-word punch ("YES.", "SQUID.", "SOUND.") | 9–10 % | 140 px | centered, accent or white |
| End-screen title | 4.6 % | 68 px | top-left |
| Tiny captions (sources, "each icon = …") | 1.1–1.3 % | 16–20 px Poppins | bottom-left or under graphic |

So labels are **medium, not tiny**: a main label spans ~40–45 % of the frame width.

## 3. Label positions

1. **Bottom-center** keyword label (most common for accent labels), with underline.
2. **Top-center** title/question ("WHAT DOES IT EAT?", "YOUR OPTIONS", chart titles).
3. **Bottom-left status chip**: dark box flush to the left edge, white text + round ✓ icon on the right ("SHARKS: RARE ✓"). Used for the "false safety" rules in the cold open.
4. **Right-side claim rows**: dark translucent boxes bleeding off the right edge, text left-aligned inside; important words white, filler words grey; the final (strongest) row turns accent (accent text on accent-tinted box).
5. **Centered statement** on a near-black frame (white line + accent second line), sometimes with a ring pulse behind a single word.
6. **Stamps**: rotated −4° to −8°, accent outline box + accent text, slight rough texture ("CANCEL", "COMPLAINT", "MONSTER", "WINNER"; a ✓-color version "STOPPED").
7. Small **context tag** top-center in a dark pill ("THE ESSEX · NOVEMBER 1820 · PACIFIC OCEAN" style) for dates/places.

## 4. Label animation and timing

- **Sync:** label appears **on the spoken word**: measured lag −0.23 s … +0.13 s (median ≈ +0.07 s). → we trigger at `word.start − 0.05 s`.
- **In (accent label, measured frame-by-frame):** ~130–330 ms: text fades in from 0 → 1 while settling from slightly wider tracking; the **underline wipes left → right in ~130–150 ms**, starting together with the text.
- **Hold:** a continuous slow **scale-up of ~6–8 % over the hold** (the label keeps "breathing" outward). This is the "small constant motion" inside a scene.
- **In (white rows / chips):** 170–200 ms fade + small rise; the bottom-left chip **slides in from the left** (≈430 ms ease-out).
- **Punch words** ("YES.", "SOUND."): hard cut in (0 ms), no fade.
- **Out:** quick fade ~150 ms, or simply cut with the scene.
- List items appear one per spoken item; rejected items get a **strike line in the accent color, drawn left → right (~200 ms)**, and the text dims to ~45 %.

## 5. Underline

- Same color as the label (accent), **≈ 4 px @1080** (3 px @720), square ends.
- Sits ≈ 0.25 em below the baseline and **overshoots the text by ~0.15 em on each side**.

## 6. Cut rhythm

- Hard cuts (`scene>0.08`): 86 in 10 min → **median 5.5 s** between cuts (IQR 2.5–9.4 s).
- All visual events (`scene>0.025`, incl. new labels/elements): **median 4.9 s**.
- Inside a shot, something changes every **~2–3 s** (label, new element, counter, zoom).
- Transitions: mostly **hard cuts**; a few **slides/panel wipes** (split screens sliding in), one **vertical scan-line wipe**, one **ink/smoke wipe**, **dip-to-black** before statement screens.
- **Our scene table** (from our voice): many scenes run 7–12 s (S36 = 15.7 s, S45 = 16.4 s). To match the reference we add a secondary beat **every ~4–5 s**, not only at the midpoint.

## 7. Camera moves

- Every shot moves: **slow push-in** (≈ 1.00 → 1.10 over 5 s; the diver push-in at 0:14–0:23 goes ~1.0 → 1.4), or a slow lateral drift.
- Animals **slide in from a frame edge** and keep gliding slowly.
- Detail **cut-ins** (jaw close-up, organ cutaway), **split screens** (2–3 panels, each with a top title).
- Light camera shake only on impacts (2–4 px, ~300 ms).

## 8. Animals

- **Flat 2D vector**, single grey fill, **fine vertical striation/grain texture** at ~5–8 % contrast, a **slightly irregular hand-cut silhouette**, a 1–3 px **lighter rim** on the top edge, a darker underside fin shape, a **tiny black dot eye**, one thin mouth line. No gradients beyond a soft top-to-bottom shade, no outlines.
- Other species keep their own flat colors (orca black/white, squid red-brown); we will keep sharks grey and **avoid red entirely**.

## 9. Diver ("YOU")

- Side view, flat: dark suit `#212F39`, white tank, yellow fins, a thin teal stripe on the torso, small mask highlight; no face detail.
- Labeled "YOU" (white, small, centered below or above) in some shots.
- Also shown as an **x-ray/scan silhouette** (green glow, lungs highlighted) in HUD scenes.
- Our **Swimmer** follows this exactly (same flat build, same proportions and colors), with a cyan cap/goggle strap replacing the yellow fins; head above the surface line, legs below.

## 10. Data-viz styles

| Component | Reference look | HADAL version |
|---|---|---|
| **Ruler** | thin 2 px light line (≈ `#C8CCCE`) under the animal, no ticks, value centered below ("~16 M") in white; comparison object row below (bus, elephants) | same; value in white, the comparison line in accent + underline |
| **Meter** | horizontal rounded bar, dark track `#2A3035`, gradient fill green → yellow → red, big value centered below + tiny Poppins caption | dark track, fill gradient `#31D4CD` (dim) → `#20F0EC` (bright); value white |
| **Depth gauge** | right-edge vertical scale with thin ticks + tiny labels, moving value "1,150 m ▸" with a small accent triangle | same, cyan triangle |
| **Timer** | dark rounded box top-right, big white digits | same |
| **Ring counter** | circle with accent arc + number in the middle | same, cyan arc |
| **Pie** | flat 2-color pie (accent + blue-grey), labels inside | cyan + blue-grey |
| **Icon array** | rows of small white animal icons; removed icons fade to dark accent; tiny "EACH ICON = …" caption bottom-left; value box on the right (big number + caption) | white icons, cyan-dim when "removed/killed" |
| **Bar compare** | vertical segmented VU bars, labels under each, the winner topped with a stamp | same; winner in cyan |
| **Speed/length bars** | horizontal thin bars with a left label (YOU / ANIMAL) and value at bar end | same |
| **Scale/balance** | flat line-art balance with an object on one pan | same |
| **Map** | dark teal sea, muted green land, target highlighted in accent with a thin accent circle + white name label, tiny study tag at the top | dark map, land muted grey-green, route/target in cyan |
| **Board / lineup** | dark board with height lines, name plates (white on black) | used for the S36 "suspects" board |

## 11. HUD / sonar

- Near-black green bg (`#000504`), **thin sweep line** (soft green), **concentric arcs**, a faint grid in some shots.
- Target drawn as a **glowing green silhouette**; **corner-bracket lock** in accent with a tiny "LOCKED" tag above it.
- Bottom-right **"TRACKING: 00:41"**-style readout in Poppins SemiBold, muted green.
- → HADAL: same layout, all green → `#31D4CD` (lines 45 %, text 55 %, silhouette 90 %), brackets + "LOCKED" in `#20F0EC`.

## 12. Historical scenes (correction to our earlier assumption)

The reference does **not** put the whole story on parchment. It uses three looks:
1. **"Dusk" cross-section** for the main historical story: gradient sky (grey-blue → warm beige at the horizon), flat dark sea, flat brown/cream ship, small dark context tag at the top ("NAME · DATE · PLACE").
2. **Paper props** on a dark bg: a cream document card (official complaint, a commission notice), slightly rotated, with a stamp on it.
3. **Old-map parchment** (beige paper, sepia ink, compass rose, script title) used **once**, as a short interlude; plus a **book cover** (flat brown cover, cream type) on a dark brown bg, captioned "INSPIRED BY …".
Scientists are **simple stick figures** (white coat, round head, glasses) in front of a whiteboard in a grey room.

→ Proposal for S32–S37: S32 + S34 = parchment ink map (spec), S33 = newspaper as a **paper prop on dark bg**, S35 = **dusk cross-section** of the creek with stick-figure townspeople, S36 = suspects board, S37 = stamps + book cover on brown bg. Paper colors `#E9DFC7` / ink `#3B2F25` as in the spec.

## 13. Real footage

- **5 clips**: 0:24 (2 s), 0:36 (2.7 s), 0:39 (3.5 s), 2:16 (≈4 s), 8:30 (≈5 s) → 2–5 s each, all "proof that it's real" moments (the real animal, a real behavior, an aerial).
- Kept **close to natural color**, slightly darkened, with the same vignette; one carries a tiny top-left tag. Hard cut in and out.
- → Our 5 slots (S06, S10, S17, S21, S48) match this count. Grade: −25 % saturation, teal-dark tint, vignette.

## 14. End screen

- **Title** "THANKS FOR WATCHING" top-left: x ≈ 117 px, cap top y ≈ 293 px, ~68 px Archivo Black, with a **light-to-grey left→right shimmer** on reveal.
- **Speech bubble** below: rounded rect `#1B2026` at ~85 %, x 116–855, y 395–552, tail bottom-left, white Poppins SemiBold question.
- **Dashed box** right: **x 1046–1810, y 288–717 (≈ 764 × 429)**, 2 px grey dashes `#636D73`, radius ~8 px. (Spec said 640×360 at 1150,300 — the reference box is bigger; we follow the reference.)
- **"WATCH NEXT"** in accent, centered under the box at y ≈ 772.
- The animal drifts slowly along the bottom; particles continue; elements appear one after another over ~6 s (title → bubble → box → label).

## 15. Background motion

- **Particles:** two layers — many tiny sharp dots (1–2 px, 20–50 % white) and fewer **large soft bokeh discs** (15–40 px, 4–8 % white) drifting slowly up/sideways.
- **Light rays** in lit scenes: wide, soft, diagonal beams from the top, slowly swaying; animated surface ripple line at the very top in near-surface shots.
- River scenes (ours): same layers, with warm silt instead of white.

## 16. Audio

- Speech rate: **169 wpm** (ours: 1,300 words / 7:45 ≈ 168 wpm — matches).
- Integrated loudness **−15.1 LUFS**, LRA 3.2 LU (very even).
- Few long pauses: 76 pauses > 0.6 s, only 2 > 1 s.
- **Music bed is louder than the spec assumes:** mid-pause level ≈ −23.6 dBFS vs. speech ≈ −16.5 dBFS RMS → the bed sits roughly **8–12 dB under the voice**, clearly audible in the gaps; it never drops out; it fades after the last line.
  → Spec says −28 dB + 4 dB duck. Following the reference: bed at about **−12 dB relative to the voice** with ~4 dB of sidechain ducking, so it is audible between sentences. (Confirm, see question below.)

## 17. Decisions to confirm before building

1. Animal grey: use the reference's darker `#52575B` body (spec `#7E8488`).
2. Fonts: Archivo Black (labels) + Poppins SemiBold (captions) instead of Montserrat + Inter.
3. End-screen box 764×429 at (1046, 288) like the reference, instead of 640×360 at (1150, 300).
4. Historical chapter mix (§12) instead of all-parchment.
5. Music bed ~−12 dB under the voice (reference) instead of −28 dB (spec).
