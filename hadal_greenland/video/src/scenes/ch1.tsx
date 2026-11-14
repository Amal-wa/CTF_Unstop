import React from "react";
import { AbsoluteFill } from "remotion";
import { C, clamp, easeInOut, prog, range, Svg, useScene } from "../lib";
import { Water } from "../components/bg";
import { BeatCam, beatTimes } from "../components/beats";
import { DeepDark, GreenlandShark, IceSheet, NightSky, PolarBear, Seal, Zzz } from "../components/arctic";
import { Chip, Label, Stamp, Tag } from "../components/text";
import { Rings } from "../components/viz";

// ------------------------------------------------------------------ shared Arctic cross-section
// sky 0..Y0, ice Y0..Y1 with a breathing hole at HX, dark water below.
export const Y0 = 300, Y1 = 420, HX = 1250;
const SKY: [string, string] = ["#040A12", "#0E1B27"];

/** moonlight shaft through the breathing hole */
const HoleLight: React.FC<{ x?: number; y?: number; o?: number }> = ({ x = HX, y = Y1, o = 1 }) => (
  <g opacity={o}>
    <defs>
      <linearGradient id="hl" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#BFE6F2" stopOpacity="0.22" />
        <stop offset="1" stopColor="#BFE6F2" stopOpacity="0" />
      </linearGradient>
    </defs>
    <polygon points={`${x - 50},${y} ${x + 50},${y} ${x + 190},${y + 640} ${x - 170},${y + 640}`} fill="url(#hl)" />
  </g>
);

export const ArcticWorld: React.FC<React.PropsWithChildren<{ moon?: boolean; aurora?: number; dark?: number; light?: number; sky?: [string, string] }>> = ({ children, moon = true, aurora = 1, dark = 0, light = 1, sky = SKY }) => (
  <>
    <Water kind="deep" surfaceY={Y1} sky={sky}>
      <NightSky h={Y0} moon={moon ? { x: 470, y: 120 } : undefined} aurora={aurora} />
    </Water>
    <Svg>
      <HoleLight o={light} />
      {children}
      <IceSheet y0={Y0} y1={Y1} hx={HX} hw={120} />
      {dark > 0 && <DeepDark from={Y1 + 150} opacity={dark} />}
    </Svg>
  </>
);

/** the sleeping seal (YOU) hanging vertically under the hole, nose at the water line */
export const SEAL_Y = Y1 + 205;
export const SleepingSeal: React.FC<{ you?: number; x?: number; bob?: number }> = ({ you = 0, x = HX, bob = 1 }) => {
  const { t } = useScene();
  return <Seal x={x} y={SEAL_Y + Math.sin(t * 0.9) * 4 * bob} s={1} rot={-90} you={you} id="sl" />;
};

// ------------------------------------------------------------------ S01 — تخيل إنك فقمة
export const S01: React.FC = () => {
  const { t, at, dur } = useScene();
  const b = beatTimes([], dur);
  return (
    <AbsoluteFill>
      <BeatCam beats={b} frames={[{ z: 1.25, x: HX - 120, y: 560 }]} push={0.05}>
        <ArcticWorld>
          <SleepingSeal you={prog(t, at("فقمة") - 0.1, 0.25)} />
        </ArcticWorld>
      </BeatCam>
      <Label text={"أنت = {فقمة}"} t0={at("فقمة") - 0.05} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S02 — night, weeks without sun, thick ice, hungry polar bear
export const S02: React.FC = () => {
  const { t, at, dur } = useScene();
  const a = [at("ليل"), at("والشمس"), at("فوڨك"), at("جليد"), at("الجليد"), at("دب")];
  const b = beatTimes(a, dur);
  const bearX = range(t, [a[4] - 0.4, dur], [520, 1010], easeInOut);
  const sniff = clamp((t - at("يدور")) / 0.4);
  return (
    <AbsoluteFill>
      <BeatCam
        bySeg
        beats={b}
        frames={[
          { z: 1.12, x: 960, y: 300 }, // wide: sky over the ice
          { z: 1.3, x: 640, y: 230 }, // night: moon + stars
          { z: 1.3, x: 1300, y: 230 }, // the sun won't rise: pan along the dark horizon
          { z: 1.3, x: 1180, y: 380 }, // above YOU: the ice
          { z: 1.45, x: 1150, y: 360 }, // thick ice (closer)
          { z: 1.45, x: 760, y: 250 }, // on the ice …
          { z: 1.7, x: 880, y: 260 }, // … a hungry polar bear
        ]}
      >
        <ArcticWorld aurora={1}>
          <SleepingSeal />
          {/* sun far below the horizon: faint glow that never comes up */}
          <ellipse cx={1500} cy={Y0 + 30} rx={260} ry={60} fill="#3E5A6A" opacity={0.18 * prog(t, at("والشمس"), 0.6)} />
          {t > a[4] - 0.6 && <PolarBear x={bearX} y={Y0 + 2} s={0.9} walk={1 - sniff * 0.8} sniff={sniff} opacity={prog(t, a[4] - 0.6, 0.4)} />}
        </ArcticWorld>
      </BeatCam>
      <Tag text="القطب الشمالي · ليل" t0={at("ليل")} t1={at("فوڨك") - 0.1} />
      <Label text={"الشمس: بعد {أسابيع}"} t0={at("أسابيع")} t1={at("جليد") - 0.15} pos="bottom" />
      <Label text={"فوقك: جليد {سميك}"} t0={at("سميك") - 0.3} t1={at("دب") - 0.15} pos="bottom" />
      <Label text={"دب قطبي {جوعان}"} accent={false} t0={at("جوعان")} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S03 — so you decide to sleep in the water
export const S03: React.FC = () => {
  const { t, at, dur } = useScene();
  const sl = at("تنام");
  const b = beatTimes([sl], dur);
  // seal glides in under the ice and turns upright under the hole
  const p = range(t, [0, sl + 0.2], [0, 1], easeInOut);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} frames={[{ z: 1.05, x: 1000, y: 560 }, { z: 1.45, x: HX - 60, y: 560 }]}>
        <ArcticWorld>
          <Seal x={range(p, [0, 1], [700, HX])} y={range(p, [0, 1], [700, SEAL_Y])} rot={range(p, [0, 1], [-10, -90])} sleep={p > 0.8} you={1} id="s3" />
          <Zzz x={HX + 40} y={Y1 + 40} t0={sl} />
        </ArcticWorld>
      </BeatCam>
      <Label text={"{تنام} في الماء"} t0={sl} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S04 — floating still, nose at the surface, slow heart, safe
const HeartLine: React.FC<{ t0: number; x: number; y: number; w?: number }> = ({ t0, x, y, w = 420 }) => {
  const { t } = useScene();
  if (t < t0) return null;
  const pts: string[] = [];
  const period = 2.2; // slow heartbeat
  for (let i = 0; i <= 120; i++) {
    const xx = (i / 120) * w;
    const ph = ((t - t0) * 1.0 - (i / 120) * 2.6 + 50 * period) % period;
    const k = ph < 0.12 ? Math.sin((ph / 0.12) * Math.PI) * -46 : ph < 0.22 ? Math.sin(((ph - 0.12) / 0.1) * Math.PI) * 18 : 0;
    pts.push(`${x - w / 2 + xx},${y + k}`);
  }
  return <polyline points={pts.join(" ")} stroke={C.hud} strokeWidth={4} fill="none" opacity={prog(t, t0, 0.2) * 0.95} />;
};

export const S04: React.FC = () => {
  const { t, at, dur } = useScene();
  const a = [at("أنفك"), at("وڨلبك"), at("هنا"), at("لأنه")];
  const b = beatTimes(a, dur);
  return (
    <AbsoluteFill>
      <BeatCam
        bySeg
        beats={b}
        frames={[
          { z: 1.1, x: HX - 100, y: 620 }, // floating, not moving
          { z: 1.85, x: HX, y: Y1 + 20 }, // nose at the surface
          { z: 1.85, x: HX, y: SEAL_Y + 60 }, // heart (pan down, same zoom)
          { z: 1.85, x: HX - 140, y: SEAL_Y + 10 }, // safe
          { z: 1.85, x: HX - 300, y: SEAL_Y + 120 }, // nothing faster: empty water around you
        ]}
      >
        <ArcticWorld>
          <SleepingSeal you={0.6} />
          <Rings x={HX} y={Y1 + 2} t0={at("أنفك")} n={2} r={60} w={3} period={0.9} />
          {t > at("وڨلبك") && (
            <g transform={`translate(${HX + 4},${SEAL_Y + 40})`} opacity={prog(t, at("وڨلبك"), 0.2)}>
              <path d="M0,10 C-14,-6 -30,4 -18,20 L0,36 L18,20 C30,4 14,-6 0,10 Z" fill={C.accent} transform={`scale(${1 + 0.18 * Math.max(0, Math.sin(((t - at("وڨلبك")) / 2.2) * Math.PI * 2) ** 8)})`} />
            </g>
          )}
        </ArcticWorld>
      </BeatCam>
      <Svg>
        <HeartLine t0={at("وڨلبك")} x={520} y={150} w={460} />
      </Svg>
      <Label text={"تطفو {بلا حركة}"} t0={at("تتحرك")} t1={at("وڨلبك") - 0.15} pos="bottom" />
      <Label text={"النبض: {بطيء}"} t0={at("يدڨ")} t1={at("هنا") - 0.15} pos="bottom" />
      <Chip text="آمن" t0={at("بأمان")} y={190} />
      <Label text={"لا شيء {أسرع منك}"} t0={at("أسرع")} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S05 — that's true: nothing here is faster than you
export const S05: React.FC = () => {
  const { t, at, dur } = useScene();
  const b = beatTimes([at("صحيح"), at("أسرع")], dur);
  // one quick showcase lap: the seal darts out of the hole column and back (fast + agile)
  const p = range(t, [0.1, dur - 0.2], [0, 1], easeInOut);
  const ang = p * Math.PI * 2;
  const sx = HX - 380 + Math.cos(ang) * 380, sy = 680 + Math.sin(ang) * 170;
  const dir = Math.atan2(Math.cos(ang) * 170, -Math.sin(ang) * 380) * (180 / Math.PI);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} frames={[{ z: 1.05, x: 960, y: 600 }, { z: 1.25, x: 1000, y: 640 }, { z: 1.4, x: 960, y: 660 }]}>
        <ArcticWorld>
          {[0.06, 0.12, 0.18].map((d, i) => {
            const a2 = (p - d * 0.25) * Math.PI * 2;
            return <ellipse key={i} cx={HX - 380 + Math.cos(a2) * 380} cy={680 + Math.sin(a2) * 170} rx={60 - i * 12} ry={18 - i * 4} fill={C.accent} opacity={0.10 - i * 0.025} />;
          })}
          <Seal x={sx} y={sy} rot={dir} sleep={false} you={1} id="s5" />
        </ArcticWorld>
      </BeatCam>
      <Stamp text="صحيح" t0={at("صحيح")} x={1460} y={210} color={C.hud} fill="rgba(0,20,20,0.35)" size={56} />
      <Label text={"الأسرع هنا: {أنت}"} t0={at("أسرع")} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S06 — but below you, in the dark, something doesn't need to be faster
export const S06: React.FC = () => {
  const { t, at, dur } = useScene();
  const a = [at("تحتك"), at("شي"), at("يحتاج")];
  const b = beatTimes(a, dur);
  const glint = prog(t, at("شي"), 0.3);
  return (
    <AbsoluteFill>
      <BeatCam
        bySeg
        beats={b}
        frames={[
          { z: 1.3, x: HX, y: 520 }, // the sleeping seal
          { z: 1.3, x: 960, y: 820 }, // tilt down: below you, the dark
          { z: 1.5, x: 1080, y: 800 }, // something there (eye glint)
          { z: 1.8, x: 1180, y: 790 }, // closer on the eye
        ]}
        push={0.04}
      >
        {/* deeper world: same Arctic, the shark far below in the dark */}
        <ArcticWorld dark={1} light={0.8}>
          <SleepingSeal />
        </ArcticWorld>
        <Svg>
          <GreenlandShark x={700 + t * 8} y={900} s={1.2} id="s6" opacity={0.55 + 0.2 * glint} color="#22282B" belly="#2A3134" glint={glint} parasite={false} />
        </Svg>
      </BeatCam>
      <Label text={"تحتك… في {الظلام}"} t0={at("الظلام")} t1={at("يحتاج") - 0.15} pos="bottom" />
      <Label text={"ما يحتاج يكون {أسرع}"} t0={at("يحتاج")} pos="bottom" />
    </AbsoluteFill>
  );
};
