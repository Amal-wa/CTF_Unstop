# HADAL style tokens and components

The full measurement study of the reference video is in `style_notes.md` (same folder). This file is the short, current version of the tokens (it includes the user's later fixes, which override style_notes.md where they differ).

## Colours
| Role | Value |
|---|---|
| Deep ocean bg | top `#0A1D26` → mid `#04101A` → bottom `#000406` |
| Lit open water | `#3A697C` → `#12445B` → `#072635` |
| River / murk | `#3A3220` → `#2B2414` → `#0D0B06`; murk `#17130B` → `#040302` |
| Tropical shallows | water `#123A3E` → `#0A2226`; sand `#4A4434` → `#2E2A20`; night sand `#1E1C16` |
| Black statement bg | `#081218` → `#010304` |
| HUD bg | `#00080A` |
| Animal body / lit / rim / belly | `#52575B` / `#6B7074` / `#7A868C` / `#8C9195` |
| Label text / grey words | `#EEEAE0` / `#8A8D8A` |
| Accent | `#20F0EC` |
| Secondary (HUD, ✓, gauges) | `#31D4CD` at 45–90 % |
| Boxes / bubbles | `rgba(6,20,28,0.78)` / `rgba(27,32,38,0.88)` |
| Paper / ink | `#E9DFC7` / `#3B2F25` |
| YOU | skin `#A38D7E`, suit `#1E2A33`, cap cyan |
| Exceptions | creature-specific warm colours only on that creature (e.g. cone shell `#D9C3B5` + `#7A5A44`) |
Never red. Objects (car, horse, cup…) get muted natural colours.

## Type
- Labels: **Archivo Black**, uppercase, letter-spacing 0.04 em, text-shadow `0 2px 12px rgba(0,0,0,.55)` (off on paper scenes).
- Captions/UI: **Poppins SemiBold** 16–30 px. Thumbnails: **Anton**. Old-map titles: Old Standard TT. Symbol fallback: Noto Sans Math.
- Sizes @1080p: main label 54 px (bottom-center, y≈930); title 44 px (top, y≈92); chip 44–46 px bottom-left sliding from the left with ✓; claim rows 34–36 px in dark boxes bleeding off the right edge (x≈1010, rows ~158 px apart, last row cyan on a cyan-tinted box); statement screens 64 px centered; punch words 140–170 px; tiny captions 20–24 px.
- Underline: label colour, ≈0.075 em thick, 0.22 em below baseline, overshoots 0.15 em each side, wipes L→R in 120 ms.

## Motion
- Label in 150 ms (fade + 10 px rise + tracking settles from 0.12 em), out 100 ms, slow 6 % grow over ~4.5 s while held.
- Pop-ins: spring 0.9 → 1.0 in 150 ms. Stamps: 1.35 → 1.0 in 140 ms, rotated −6°.
- Camera: every shot moves; slow push ≤ 5 % per beat; reframes are eased ≈0.7 s moves (never instant jumps); within a scene the zoom only increases (then pans), max 2.4×; scenes are joined by a 0.35 s cross-dissolve; impacts get a 2–4 px shake for ~300 ms.
- Particles always on; rays in lit water; animals glide in from frame edges and keep moving.

## Components (in assets/template/src/components)
| File | Components |
|---|---|
| `bg.tsx` | `Water` (kinds: ocean, deep, river, murk, black, hud, brown; `surfaceY` for cross-sections), `Surface`, `Particles`, `Camera`, `Grain` |
| `beats.tsx` | `beatTimes(anchors, dur, maxGap=2.6)`, `BeatCam({beats, frames:[{z,x,y}]})`, `beatIndex` |
| `text.tsx` | `Label`, `Rich`, `Caption`, `Chip`, `ClaimRows`, `Stamp`, `Tag`, `ListBuilder` (active box, strike, ✓), `CheckIcon` |
| `viz.tsx` | `Ruler`, `Meter`, `Counter`, `BarCompare`, `IconArray`, `DrawPath` (pathLength draw-on), `Rings`, `Pie` |
| `hud.tsx` | `SonarSweep`, `HUDBrackets`, `Readout` |
| `creatures.tsx` | `BullShark` (stocky, blunt snout, hinged-jaw `mouthOpen`), `SharkTop`, `GreatWhite`, `Hammerhead`, `Fish`, `Swimmer` (cross-section YOU; `jolt`, `thrash`, `frozen`, `shrug`, `legsOnly`), `WaterTint` |
| `icons.tsx` | `Fin`, `WaterTile`, `Car`, `Horse`, `Fist`, `Cup`, `Glass`, `EyeIcon`, `Tree`, `Dam`, `Pipe`, `Buildings`, `Flag`, `InkCross`, `Bandage`, `Person`, `StickFigure`, `Reeds`, `Roots`, `Toggle`, `PaperFrame`, `PaperCard` |
| `map.tsx` | `MapView`, `geo` (needs `src/geo.ts` from `scripts/geo.py` + Natural Earth) |
| `footage.tsx` | `FootageSlot` (plays `public/footage/<slot>.mp4` graded, else shows the fallback children) |
| `Short.tsx` | vertical Shorts layout |
New creatures follow the same recipe: one flat fill, soft countershading via a clipped gradient, faint striation pattern, lighter rim on the top contour, tiny dark eye, separate animated parts (tail, fins, jaw) rotating around pivots.

## Scene code pattern
```tsx
export const S07: React.FC = () => {
  const { t, at, dur } = useScene();          // t = local seconds
  const beats = beatTimes([at("category"), at("fastest"), at("insulin")], dur);
  return (
    <AbsoluteFill>
      <Water kind="deep" />
      <BeatCam beats={beats} frames={[{ z: 1, x: 960, y: 540 }, { z: 1.4, x: 600, y: 560 }]}>
        <Svg>{/* creature, data viz … */}</Svg>
      </BeatCam>
      <ClaimRows rows={[{ text: "…", t0: at("fastest") }]} />
    </AbsoluteFill>
  );
};
```
See `assets/template/src/scenes/example_ch1.tsx` (video #1 cold open) for a complete chapter.
