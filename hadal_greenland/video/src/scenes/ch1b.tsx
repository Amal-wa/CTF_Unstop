import React from "react";
import { AbsoluteFill } from "remotion";
import { C, easeInOut, FONT, prog, range, Svg, useScene } from "../lib";
import { Camera, Water } from "../components/bg";
import { BeatCam, beatTimes, BoardCam } from "../components/beats";
import { GreenlandShark, Seal } from "../components/arctic";
import { GreatWhite } from "../components/creatures";
import { Caption, Label } from "../components/text";
import { Rings } from "../components/viz";
import { Board, Bubbles, Deep, T, Timeline } from "../components/kit";
import { ArcticWorld, HX, SEAL_Y, SleepingSeal, Y1 } from "./ch1";
import { HUDBrackets } from "../components/hud";

// ------------------------------------------------------------------ S07 — no sound, no wave, nothing (punch words; the shape rises)
export const S07: React.FC = () => {
  const { t, at, dur } = useScene();
  const a = [at("موجة"), at("ولا")];
  const b = beatTimes(a, dur);
  const rise = range(t, [0, dur], [960, 860]);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} frames={[{ z: 1.3, x: HX - 60, y: 700 }, { z: 1.45, x: HX - 80, y: 760 }, { z: 1.6, x: HX - 40, y: 720 }]} push={0.04}>
        <ArcticWorld dark={1} light={0.7}>
          <SleepingSeal />
        </ArcticWorld>
        <Svg>
          <GreenlandShark x={HX - 260} y={rise} s={1.15} rot={-8} id="s7" color="#20262A" belly="#272E31" opacity={0.75} parasite={false} glint={0.4} swim={0.6} />
        </Svg>
      </BeatCam>
      <Label text="لا صوت." t0={at("صوت") - 0.1} t1={at("لا", 2) - 0.1} pos="center" size={110} grow={false} />
      <Label text="لا موجة." t0={at("موجة") - 0.1} t1={at("ولا") - 0.1} pos="center" size={110} grow={false} />
      <Label text={"{ولا شي.}"} t0={at("ولا")} pos="center" size={110} grow={false} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S08 — and in the morning, nobody will find you
const DAWN: [string, string] = ["#1C2A3A", "#5E6E7C"];
export const S08: React.FC = () => {
  const { at, dur } = useScene();
  const b = beatTimes([at("يلڨاك")], dur);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} frames={[{ z: 1.15, x: HX, y: 460 }, { z: 1.4, x: HX, y: 470 }]}>
        <ArcticWorld sky={DAWN} moon={false} aurora={0} light={1.2}>
          <Rings x={HX} y={Y1 + 2} t0={0} n={2} r={50} w={2} period={0.8} />
          <Bubbles x={HX + 10} y={SEAL_Y + 120} n={4} rate={0.6} h={300} />
        </ArcticWorld>
      </BeatCam>
      <Label text={"ما أحد راح {يلقاك}"} t0={at("أحد") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S09 — keep this seal in mind (pinned card)
export const S09: React.FC = () => {
  const { t, at, dur } = useScene();
  const fly = prog(t, at("راح") - 0.1, 0.7, easeInOut);
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("بالك"), at("نرجع")]} dur={dur}>
        <Board>
          <g transform={`translate(${960 - fly * 520},${520 - fly * 230}) scale(${1 - fly * 0.45}) rotate(${-3 + fly * -4})`}>
            <rect x={-300} y={-210} width={600} height={420} rx={10} fill="#E9DFC7" />
            <rect x={-270} y={-180} width={540} height={300} fill="#0E1B27" />
            <Seal x={0} y={-30} s={0.9} rot={-12} you={1} id="s9" />
            <T x={0} y={180} size={46} color="#3B2F25">الفقمة</T>
            <circle cx={0} cy={-200} r={18} fill={C.accent} />
            <circle cx={-5} cy={-205} r={6} fill="#fff" opacity={0.5} />
          </g>
        </Board>
      </BoardCam>
      <Label text={"خلّها في {بالك}"} t0={at("بالك") - 0.2} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S10 — dangerous shark = speed: great white breaches, mako like an arrow
const Mako: React.FC<{ x: number; y: number; s?: number; flip?: boolean }> = ({ x, y, s = 0.6, flip }) => (
  <g transform={`translate(${x},${y}) scale(1,0.78)`}>
    <GreatWhite x={0} y={0} s={s} flip={flip} id="mako" swim={3} lit />
  </g>
);
export const S10: React.FC = () => {
  const { t, at, dur } = useScene();
  const a = [at("السرعة"), at("القرش"), at("ينط")];
  const b = beatTimes(a, at("وقرش"));
  const mako = t >= at("وقرش") - 0.05;
  if (!mako) {
    // part 1: speed idea → great white breach (lit ocean cross-section)
    const j = at("ينط");
    const jp = range(t, [j - 0.5, j + 0.5, j + 1.3], [0, 1, 0.2], easeInOut);
    const surf = 380;
    return (
      <AbsoluteFill>
        <BeatCam bySeg beats={b} frames={[{ z: 1.05, x: 960, y: 540 }, { z: 1.12, x: 900, y: 520 }, { z: 1.2, x: 960, y: 480 }, { z: 1.4, x: 960, y: 400 }]}>
          <Water kind="ocean" surfaceY={surf} rays sky={["#2B3A44", "#6F8A96"]} />
          <Svg>
            {t < at("القرش") && Array.from({ length: 14 }).map((_, i) => {
              const yy = 460 + (i % 7) * 80, xx = ((i * 260 + t * 2400) % 2400) - 240;
              return <line key={i} x1={xx} x2={xx + 220} y1={yy} y2={yy} stroke="#CFE6EE" strokeWidth={3} opacity={0.35 * prog(t, at("السرعة"), 0.3)} />;
            })}
            <GreatWhite x={960} y={range(jp, [0, 1], [820, 250])} s={0.75} rot={range(jp, [0, 1], [-12, -58])} id="gw10" lit opacity={prog(t, at("القرش") - 0.3, 0.3)} />
            {jp > 0.6 && Array.from({ length: 16 }).map((_, i) => {
              const ang = -Math.PI * (0.15 + 0.7 * (i / 15));
              const r = 40 + (jp - 0.6) * 520;
              return <circle key={i} cx={960 + Math.cos(ang) * r} cy={surf + Math.sin(ang) * r * 0.9} r={8 + (i % 3) * 4} fill="#DDEFF5" opacity={0.8 * (1 - (jp - 0.6) * 1.2)} />;
            })}
          </Svg>
        </BeatCam>
        <Label text={"قرش خطير = {السرعة}"} t0={at("السرعة") - 0.2} t1={at("القرش") - 0.1} pos="bottom" />
        <Label text={"القرش الأبيض {يقفز}"} t0={at("ينط") - 0.1} pos="bottom" />
      </AbsoluteFill>
    );
  }
  // part 2: mako streaks past like an arrow
  const lt = t - at("وقرش");
  const mx = range(lt, [0, dur - at("وقرش")], [-300, 2200], easeInOut);
  return (
    <AbsoluteFill>
      <Camera from={1.02} to={1.18} t0={at("وقرش")} dur={dur - at("وقرش")} ox={1100}>
        <Water kind="ocean" rays />
        <Svg>
          {Array.from({ length: 10 }).map((_, i) => (
            <line key={i} x1={mx - 900 + (i % 3) * 60} x2={mx - 260} y1={470 + i * 14} y2={470 + i * 14} stroke="#E9F4F7" strokeWidth={3} opacity={0.12 + (i % 3) * 0.06} />
          ))}
          <g opacity={0.9}>
            <path d={`M${mx + 60},540 m-40,0 l-30,-14 l0,28 Z`} fill="#BFD3DA" />
          </g>
          <Mako x={mx} y={540} s={0.62} />
          {/* fleeing prey fish ahead */}
          {[0, 1, 2].map((i) => {
            const fx = mx + 520 + i * 70 + lt * 120;
            return <ellipse key={i} cx={fx} cy={520 + i * 30} rx={34} ry={12} fill="#A9B6BB" opacity={0.85} />;
          })}
        </Svg>
      </Camera>
      <Label text={"الماكو = {سهم}"} t0={at("الماكو") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S11 — but today's animal is something else entirely
export const S11: React.FC = () => {
  const { t, at, dur } = useScene();
  const b = beatTimes([at("اليوم"), at("ثاني")], dur);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} frames={[{ z: 1.05, x: 900, y: 560 }, { z: 1.2, x: 1000, y: 560 }, { z: 1.4, x: 1180, y: 520 }]}>
        <Deep dim={0.25}>
          <GreenlandShark x={range(t, [0, dur], [520, 820])} y={580} s={1.25} id="s11" />
        </Deep>
      </BeatCam>
      <Label text={"شي ثاني {تماماً}"} t0={at("ثاني") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S12 — slowest fish ever measured, relative to its size
export const S12: React.FC = () => {
  const { t, at, dur } = useScene();
  const t0 = at("سرعتها");
  const rows = [
    { name: "الماكو", w: 1.0 },
    { name: "القرش الأبيض", w: 0.62 },
    { name: "قرش غرينلاند", w: 0.06, hi: true },
  ];
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("أبطأ"), t0, at("بحجمها")]} dur={dur}>
        <Board>
          <T x={960} y={300} size={44}>السرعة مقارنة بالحجم</T>
          {rows.map((r, i) => {
            const y = 380 + i * 170;
            const p = prog(t, t0 + i * 0.25 - 0.6, 0.9, easeInOut);
            return (
              <g key={i}>
                <T x={1580} y={y + 12} size={36} anchor="start" color={r.hi ? C.accent : C.white}>{r.name}</T>
                <rect x={360} y={y - 30} width={900} height={52} rx={26} fill="#1E262B" />
                <rect x={1260 - 900 * r.w * p} y={y - 30} width={Math.max(52, 900 * r.w * p)} height={52} rx={26} fill={r.hi ? C.accent : "#6E7A80"} />
              </g>
            );
          })}
          <Caption text="(مقارنة نسبية · بلا أرقام)" t0={t0} x={960} y={880} size={22} />
        </Board>
      </BoardCam>
      <Label text={"{أبطأ} سمكة تم قياسها"} t0={at("أبطأ") - 0.1} pos="top" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S13 — some alive today were swimming before electricity
const Bulb: React.FC<{ x: number; y: number; on: number }> = ({ x, y, on }) => (
  <g transform={`translate(${x},${y})`}>
    <circle cx={0} cy={-30} r={70} fill="#F7D27A" opacity={0.18 * on} />
    <path d="M-30,-40 C-30,-80 30,-80 30,-40 C30,-20 16,-10 14,6 L-14,6 C-16,-10 -30,-20 -30,-40 Z" fill={on > 0.5 ? "#F7D27A" : "#8A8D8A"} />
    <rect x={-14} y={8} width={28} height={18} rx={3} fill="#6E7A80" />
  </g>
);
export const S13: React.FC = () => {
  const { t, at, dur } = useScene();
  const k = at("الكهربا");
  const X = (yr: number) => 300 + ((yr - 1600) / 426) * 1320;
  const swim = prog(t, at("يسبحون") - 0.4, 1.4, easeInOut);
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("العايشين"), at("يسبحون"), k]} dur={dur}>
        <Board>
          <Timeline x1={300} x2={1620} y={700} from={1600} to={2026} ticks={[1600, 1700, 1800, 1900, 2026]} t0={0.1} />
          {/* a living shark's line: from long ago to today */}
          <line x1={X(1650)} x2={X(1650) + (X(2026) - X(1650)) * swim} y1={560} y2={560} stroke={C.accent} strokeWidth={8} strokeLinecap="round" />
          <GreenlandShark x={X(1650) + (X(2026) - X(1650)) * swim} y={520} s={0.22} id="s13" parasite={false} />
          <g opacity={prog(t, k - 0.2, 0.2)}>
            <line x1={X(1879)} x2={X(1879)} y1={610} y2={690} stroke={C.white} strokeWidth={3} strokeDasharray="6 6" />
            <Bulb x={X(1879)} y={420} on={prog(t, k, 0.2)} />
            <T x={X(1879)} y={340} size={34}>الكهرباء</T>
          </g>
        </Board>
      </BoardCam>
      <Label text={"يسبح من {قبل الكهرباء}"} t0={k - 0.1} pos="bottom" />
      <Caption text="بعض الأفراد الأحياء اليوم" t0={at("العايشين")} x={960} y={160} size={30} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S14 — seals in its stomach; nobody knows how it catches them
export const S14: React.FC = () => {
  const { t, at, dur } = useScene();
  const a = [at("فقمات"), at("وإلى"), at("كيف")];
  const b = beatTimes(a, dur);
  const scan = prog(t, at("بطنه") - 0.2, 0.8);
  return (
    <AbsoluteFill style={{ background: C.hudBg }}>
      <BeatCam bySeg beats={b} frames={[{ z: 1.0, x: 960, y: 540 }, { z: 1.3, x: 1000, y: 560 }, { z: 1.3, x: 860, y: 560 }, { z: 1.5, x: 960, y: 540 }]}>
        <Board>
          <g opacity={0.9}>
            <GreenlandShark x={960} y={560} s={1.5} id="s14" color="#122428" belly="#16302F" parasite={false} still />
          </g>
          {/* x-ray outline of the stomach */}
          <ellipse cx={1000} cy={590} rx={260 * scan} ry={90 * scan} fill="none" stroke={C.hud} strokeWidth={3} strokeDasharray="10 8" opacity={0.8} />
          {t > at("فقمات") - 0.1 && (
            <g opacity={prog(t, at("فقمات") - 0.1, 0.25)}>
              <Seal x={1000} y={590} s={0.75} rot={8} sleep id="s14seal" />
            </g>
          )}
          <line x1={540 + 840 * ((t * 0.5) % 1)} x2={540 + 840 * ((t * 0.5) % 1)} y1={380} y2={780} stroke={C.hud} strokeWidth={2} opacity={0.35} />
          {t > at("كيف") - 0.1 && <T x={1320} y={430} size={190} color={C.accent} opacity={prog(t, at("كيف") - 0.1, 0.15)}>؟</T>}
          <HUDBrackets x={720} y={470} w={560} h={240} t0={at("فقمات")} tag="المعدة" />
        </Board>
      </BeatCam>
      <Label text={"في بطنه: {فقمات}"} t0={at("فقمات") - 0.1} t1={at("كيف") - 0.15} pos="bottom" />
      <Label text={"كيف {صادها}؟"} t0={at("كيف") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S15 — this is the Greenland shark (title)
export const S15: React.FC = () => {
  const { t, at, dur } = useScene();
  const a = [at("غرينلاند"), at("وهذا"), at("تڨابله"), at("وفي"), at("الخطير")];
  const b = beatTimes(a, dur);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} frames={[{ z: 1.0, x: 960, y: 560 }, { z: 1.05, x: 960, y: 560 }, { z: 1.2, x: 1150, y: 560 }, { z: 1.35, x: 1300, y: 520 }, { z: 1.35, x: 800, y: 600 }, { z: 1.55, x: 1310, y: 500 }]}>
        <Deep>
          <GreenlandShark x={range(t, [0, dur], [880, 1000])} y={600} s={1.45} id="s15" />
        </Deep>
      </BeatCam>
      <Label text={"قرش {غرينلاند}"} t0={at("غرينلاند") - 0.2} t1={at("تڨابله") - 0.15} pos="top" size={74} />
      <Caption text="Somniosus microcephalus" t0={at("غرينلاند")} t1={at("تڨابله") - 0.15} x={960} y={170} size={26} />
      <Label text={"لا تريد أبداً أن {تقابله}"} t0={at("تڨابله") - 0.2} t1={at("الخطير") - 0.15} pos="bottom" />
      <Label text={"مين {الخطير} صدق؟"} t0={at("الخطير") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S16 — let's start with what you'd see first
export const S16: React.FC = () => {
  const { t, at, dur } = useScene();
  const b = beatTimes([at("تشوفه")], dur);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} frames={[{ z: 1.3, x: 1100, y: 520 }, { z: 1.5, x: 1250, y: 500 }]}>
        <Deep>
          <GreenlandShark x={range(t, [0, dur], [1000, 1060])} y={560} s={1.6} id="s16" />
        </Deep>
      </BeatCam>
      <Label text={"ما ستراه {أولاً}"} t0={at("باللي") - 0.2} pos="bottom" />
    </AbsoluteFill>
  );
};
