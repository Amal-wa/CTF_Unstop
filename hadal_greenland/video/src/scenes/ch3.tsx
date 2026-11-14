import React from "react";
import { AbsoluteFill } from "remotion";
import { C, easeInOut, FONT, prog, range, Svg, useScene } from "../lib";
import { Water } from "../components/bg";
import { BeatCam, beatTimes, BoardCam } from "../components/beats";
import { GreenlandShark, PolarBear, Seal } from "../components/arctic";
import { Chip, Label, Stamp, Tag } from "../components/text";
import { HUDBrackets, Readout } from "../components/hud";
import { FootageSlot } from "../components/footage";
import { BearLeg, Board, Deep, Horse2, Reindeer, T } from "../components/kit";
import { ArcticWorld, HX, SEAL_Y, SleepingSeal, Y0, Y1 } from "./ch1";

// ------------------------------------------------------------------ S27 — the mystery: so slow… what does it eat?
export const S27: React.FC = () => {
  const { t, at, dur } = useScene();
  const b = beatTimes([at("اللغز"), at("إيش")], dur);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} frames={[{ z: 1.05, x: 900, y: 560 }, { z: 1.2, x: 1000, y: 560 }, { z: 1.4, x: 1200, y: 520 }]}>
        <Deep dim={0.2}>
          <GreenlandShark x={range(t, [0, dur], [760, 840])} y={600} s={1.2} id="s27" />
          {t > at("إيش") - 0.1 && <T x={1460} y={420} size={200} color={C.accent} opacity={prog(t, at("إيش") - 0.1, 0.15)}>؟</T>}
        </Deep>
      </BeatCam>
      <Label text={"{اللغز}"} t0={at("اللغز") - 0.1} t1={at("إيش") - 0.15} pos="top" size={60} />
      <Label text={"بهذا البطء… ماذا {يأكل}؟"} t0={at("إيش") - 0.3} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S28 — scientists opened the stomachs: things that don't belong in the sea
const XRayShark: React.FC<{ id: string; scan: number; children?: React.ReactNode }> = ({ id, scan, children }) => {
  return (
    <g>
      <GreenlandShark x={960} y={560} s={1.5} id={id} color="#122428" belly="#16302F" parasite={false} still />
      <ellipse cx={1000} cy={590} rx={270 * scan} ry={95 * scan} fill="none" stroke={C.hud} strokeWidth={3} strokeDasharray="10 8" opacity={0.85} />
      {children}
    </g>
  );
};
export const S28: React.FC = () => {
  const { t, at, dur } = useScene();
  const b = beatTimes([at("بطون"), at("لڨيوا"), at("مكان")], dur);
  const scan = prog(t, at("فتح"), 0.8);
  return (
    <AbsoluteFill style={{ background: C.hudBg }}>
      <BeatCam bySeg beats={b} frames={[{ z: 1.0, x: 960, y: 540 }, { z: 1.2, x: 1000, y: 570 }, { z: 1.4, x: 1000, y: 580 }, { z: 1.4, x: 900, y: 580 }]}>
        <Board>
          <XRayShark id="s28" scan={scan}>
            {[0, 1, 2].map((i) => t > at("أشياء") + i * 0.2 && <T key={i} x={860 + i * 140} y={620} size={90} color={C.white} opacity={prog(t, at("أشياء") + i * 0.2, 0.15) * 0.8}>؟</T>)}
          </XRayShark>
          <HUDBrackets x={720} y={470} w={560} h={240} t0={at("بطون")} tag="المعدة" />
          <line x1={540 + 840 * ((t * 0.5) % 1)} x2={540 + 840 * ((t * 0.5) % 1)} y1={380} y2={780} stroke={C.hud} strokeWidth={2} opacity={0.35} />
        </Board>
      </BeatCam>
      <Label text={"أشياء {لا مكان لها} في البحر"} t0={at("أشياء") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S29 — reindeer. horse. even a piece of polar bear.
export const S29: React.FC = () => {
  const { t, at, dur } = useScene();
  const items = [
    { t0: at("رنة") - 0.1, name: "رنّة", el: <Reindeer x={0} y={-20} s={0.95} /> },
    { t0: at("حصان") - 0.1, name: "حصان", el: <Horse2 x={0} y={70} s={0.62} /> },
    { t0: at("دب") - 0.2, name: "قطعة دب قطبي", el: <BearLeg x={0} y={-20} s={1.1} /> },
  ];
  return (
    <AbsoluteFill>
      <BoardCam anchors={items.map((i) => i.t0 + 0.1)} dur={dur}>
        <Board>
          <T x={960} y={250} size={40} color="#AEB4B7">وُجد في بطونه:</T>
          {items.map((it, i) => {
            if (t < it.t0) return null;
            const p = prog(t, it.t0, 0.18);
            const x = 1440 - i * 480;
            return (
              <g key={i} opacity={p} transform={`translate(${x},${560}) scale(${0.9 + 0.1 * p})`}>
                <circle cx={0} cy={-10} r={190} fill="rgba(195,20,31,0.08)" stroke={i === 2 ? C.accent : "#3A464E"} strokeWidth={3} />
                {it.el}
                <T x={0} y={250} size={40} color={i === 2 ? C.accent : C.white}>{it.name}</T>
              </g>
            );
          })}
        </Board>
      </BoardCam>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S30 — it doesn't hunt bears; carcasses fall into the sea; it doesn't ask where food came from
export const S30: React.FC = () => {
  const { t, at, dur } = useScene();
  const a = [at("هالحيوانات"), at("ميتة"), at("قرش"), at("يسأل")];
  const b = beatTimes(a, dur);
  const fall = range(t, [at("هالحيوانات") - 0.2, dur], [260, 800], easeInOut);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} frames={[{ z: 1.0, x: 960, y: 540 }, { z: 1.1, x: 960, y: 480 }, { z: 1.2, x: 1000, y: 520 }, { z: 1.3, x: 1000, y: 640 }, { z: 1.45, x: 1040, y: 720 }]}>
        <Water kind="deep" surfaceY={220} rays sky={["#1E2A33", "#4C5C66"]} />
        <Svg>
          <g transform={`translate(1000,${fall}) rotate(${150 + t * 3})`} opacity={0.9}>
            <Reindeer x={0} y={0} s={0.7} color="#4C4540" />
          </g>
          <GreenlandShark x={range(t, [0, dur], [560, 680])} y={900} s={0.95} id="s30" />
        </Svg>
      </BeatCam>
      <Chip text="يصيد دببة؟" t0={at("يصيد") - 0.1} t1={at("ميتة") - 0.2} check={false} cross y={160} />
      <Label text={"سقطت في البحر {ميتة}"} t0={at("ميتة") - 0.1} t1={at("يسأل") - 0.15} pos="bottom" />
      <Label text={"لا يسأل من {أين جاء}"} t0={at("يسأل") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S31 — anything that sinks… dinner
export const S31: React.FC = () => {
  const { t, at, dur } = useScene();
  const open = range(t, [0.3, 0.9, 1.2], [0, 1, 0.3], easeInOut);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([at("عشا")], dur)} frames={[{ z: 1.3, x: 1100, y: 640 }, { z: 1.5, x: 1180, y: 620 }]}>
        <Deep>
          <g transform={`translate(1240,${range(t, [0, 0.9], [420, 560], easeInOut)}) rotate(160)`} opacity={1 - prog(t, 0.9, 0.2)}>
            <Reindeer x={0} y={0} s={0.5} color="#4C4540" />
          </g>
          <GreenlandShark x={820} y={700} s={1.0} rot={-14} id="s31" mouthOpen={open} />
        </Deep>
      </BeatCam>
      <Label text={"{عشاء.}"} t0={at("عشا") - 0.05} pos="center" size={120} grow={false} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S32 — Svalbard: seals among the most common items; not carrion — some swallowed fresh
export const S32: React.FC = () => {
  const { t, at, dur } = useScene();
  const cut = at("كانت") - 0.1;
  if (t < cut) {
    return (
      <AbsoluteFill>
        <FootageSlot slot="ice_floes"><Deep /></FootageSlot>
        <Tag text="سفالبارد" t0={0.3} y={80} />
      </AbsoluteFill>
    );
  }
  const b = beatTimes([at("الفقمات"), at("وهذي"), at("بعضها"), at("طازج")], dur);
  return (
    <AbsoluteFill style={{ background: C.hudBg }}>
      <BeatCam bySeg beats={b} subZ={1.05} frames={[{ z: 1.0, x: 960, y: 540 }, { z: 1.1, x: 1000, y: 560 }, { z: 1.2, x: 1000, y: 580 }, { z: 1.3, x: 960, y: 580 }, { z: 1.4, x: 1000, y: 590 }]}>
        <Board>
          <XRayShark id="s32" scan={1}>
            <g opacity={prog(t, at("الفقمات") - 0.1, 0.2)}>
              <Seal x={1000} y={590} s={0.75} rot={8} id="s32seal" />
            </g>
          </XRayShark>
          <HUDBrackets x={720} y={470} w={560} h={240} t0={at("الفقمات")} tag="فقمات" />
        </Board>
      </BeatCam>
      <Label text={"الفقمات: من {الأكثر}"} t0={at("أكثر") - 0.1} t1={at("وهذي") - 0.15} pos="bottom" />
      <Chip text="سقطت ميتة؟" t0={at("طاحت") - 0.1} check={false} cross y={160} />
      <Stamp text="طازجة" t0={at("طازج") - 0.05} x={1450} y={330} />
      <Label text={"بعضها {ابتُلع طازجاً}"} t0={at("انبلع") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S33 — and the seal swims much faster than it
export const S33: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("أسرع")]} dur={dur}>
        <Deep rays={false}>
          <line x1={150} x2={1770} y1={470} y2={470} stroke="#2A3A44" strokeWidth={3} strokeDasharray="14 12" />
          {[0, 1, 2, 3].map((i) => <line key={i} x1={300 + t * 520 - 260 - i * 50} x2={300 + t * 520 - 120 - i * 40} y1={360 + i * 14} y2={360 + i * 14} stroke="#CFE6EE" strokeWidth={3} opacity={0.3} />)}
          <Seal x={300 + t * 520} y={380} s={0.8} rot={0} sleep={false} id="s33" />
          <GreenlandShark x={380 + t * 30} y={720} s={0.62} id="s33s" />
        </Deep>
      </BoardCam>
      <Label text={"الفقمة {أسرع بكثير}"} t0={at("أسرع") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S34 — so how does the slowest shark catch one of the fastest?
export const S34: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("أبطأ"), at("أسرع"), at("فيه")]} dur={dur}>
        <Board>
          <g opacity={prog(t, at("أبطأ") - 0.2, 0.2)}>
            <GreenlandShark x={1360} y={560} s={0.55} id="s34" flip />
            <T x={1360} y={760} size={38}>الأبطأ</T>
          </g>
          <g opacity={prog(t, at("أسرع") - 0.2, 0.2)}>
            <Seal x={560 + Math.sin(t * 5) * 20} y={560} s={0.9} sleep={false} id="s34s" />
            <T x={560} y={760} size={38}>من الأسرع</T>
          </g>
          {t > at("يصيد") && <T x={960} y={620} size={190} color={C.accent} opacity={prog(t, at("يصيد"), 0.15)}>؟</T>}
        </Board>
      </BoardCam>
      <Label text={"كيف {يصطادها}؟"} t0={at("يصيد") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S35 — remember the sleeping seal? that was you
export const S35: React.FC = () => {
  const { t, at, dur } = useScene();
  const b = beatTimes([at("الفقمة"), at("إنت")], dur);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} frames={[{ z: 1.1, x: HX - 100, y: 560 }, { z: 1.3, x: HX - 60, y: 580 }, { z: 1.6, x: HX, y: SEAL_Y - 60 }]}>
        <ArcticWorld>
          <SleepingSeal you={prog(t, at("إنت") - 0.2, 0.3)} />
        </ArcticWorld>
      </BeatCam>
      <Label text={"هذه كانت {أنت}"} t0={at("إنت") - 0.15} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S36 — best idea: it never chases. seals sleep in the water to escape bears
export const S36: React.FC = () => {
  const { t, at, dur } = useScene();
  const a = [at("يطارد"), at("الفقمات"), at("تنام"), at("تهرب")];
  const b = beatTimes(a, dur);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} frames={[{ z: 1.05, x: 960, y: 560 }, { z: 1.15, x: 1000, y: 600 }, { z: 1.25, x: HX - 100, y: 560 }, { z: 1.4, x: HX, y: 540 }, { z: 1.4, x: 900, y: 320 }]}>
        <ArcticWorld>
          <SleepingSeal />
          <PolarBear x={range(t, [0, dur], [700, 860])} y={Y0 + 2} s={0.9} walk={0.7} sniff={prog(t, at("تهرب"), 0.4)} />
          <GreenlandShark x={700} y={960} s={0.8} id="s36" opacity={0.5} color="#22282B" parasite={false} />
        </ArcticWorld>
      </BeatCam>
      <Chip text="يطارد؟" t0={at("يطارد") - 0.1} check={false} cross y={160} />
      <Label text={"{لا يطارد} أبداً"} t0={at("يطارد") - 0.1} t1={at("تنام") - 0.15} pos="bottom" />
      <Label text={"تنام في الماء… {هرباً من الدب}"} t0={at("تنام") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S37 — tail once every 7 s: almost no sound
export const S37: React.FC = () => {
  const { t, at, dur } = useScene();
  const b = beatTimes([at("سبع"), at("صوت")], dur);
  const pts: string[] = [];
  for (let i = 0; i <= 80; i++) pts.push(`${1300 + i * 6},${190 + Math.sin(i * 1.7 + t * 9) * 2}`);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} frames={[{ z: 1.2, x: 960, y: 700 }, { z: 1.35, x: 860, y: 760 }, { z: 1.5, x: 980, y: 760 }]}>
        <ArcticWorld dark={1} light={0.8}>
          <SleepingSeal />
        </ArcticWorld>
        <Svg><GreenlandShark x={760} y={900} s={1.1} id="s37" color="#262C30" belly="#2D3437" opacity={0.85} parasite={false} /></Svg>
      </BeatCam>
      <Svg>
        <rect x={1270} y={130} width={540} height={120} rx={10} fill="rgba(6,20,28,0.78)" />
        <T x={1780} y={170} size={26} anchor="start" cap color="#AEB4B7">الصوت</T>
        <polyline points={pts.join(" ")} stroke={C.hud} strokeWidth={4} fill="none" />
      </Svg>
      <Label text={"{بلا صوت} تقريباً"} t0={at("صوت") - 0.3} pos="bottom" />
      <Label text={"ذيل كل {7 ثوانٍ}"} t0={at("سبع") - 0.1} t1={at("صوت") - 0.4} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S38 — rises from below centimetre by centimetre… then opens its mouth: suction
export const S38: React.FC = () => {
  const { t, at, dur } = useScene();
  const open = at("فجأة") - 0.1, suck = at("ينسحب") - 0.1;
  const a = [at("شوي"), at("سانتي"), at("وبعدين"), open, suck];
  const b = beatTimes(a, dur);
  const rise = range(t, [0, open], [260, 0], (x) => x); // linear: slow and steady
  const mouth = range(t, [open, open + 0.25], [0, 1], easeInOut);
  // snout target under the seal's tail; shark rotated -20° (pointing up-right)
  const s = 1.1, rot = -20;
  const cx = HX - 426 * (s / 1.1) - 40, cy = SEAL_Y + 240 + 148 + rise;
  const pull = range(t, [suck, suck + 0.9], [0, 1], easeInOut);
  const fade = prog(t, dur - 1.0, 0.9);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} frames={[{ z: 1.15, x: HX - 200, y: 700 }, { z: 1.3, x: HX - 220, y: 760 }, { z: 1.45, x: HX - 160, y: 760 }, { z: 1.5, x: HX - 80, y: 720 }, { z: 1.7, x: HX - 40, y: 760 }, { z: 1.85, x: HX - 30, y: 800 }]}>
        <ArcticWorld dark={0.8} light={0.8}>
          <g transform={`translate(${-pull * 30},${pull * 90}) rotate(${pull * -25} ${HX} ${SEAL_Y})`}>
            <SleepingSeal bob={1 - pull} />
          </g>
        </ArcticWorld>
        <Svg>
          <GreenlandShark x={cx} y={cy} s={s} rot={rot} id="s38" mouthOpen={mouth} color="#3A4043" belly="#4A5154" parasite={false} swim={0.5} />
          {t > suck && Array.from({ length: 12 }).map((_, i) => {
            const ang = (i / 12) * Math.PI * 2;
            const ph = ((t - suck) * 1.6 + i / 12) % 1;
            const r = 260 * (1 - ph);
            const mx = HX - 30, my = SEAL_Y + 250;
            return <line key={i} x1={mx + Math.cos(ang) * r} y1={my + Math.sin(ang) * r} x2={mx + Math.cos(ang) * (r + 60)} y2={my + Math.sin(ang) * (r + 60)} stroke="#CFE6EE" strokeWidth={3} opacity={0.5 * ph} />;
          })}
          <rect x={-200} y={-200} width={2400} height={1600} fill="#000" opacity={fade} />
        </Svg>
      </BeatCam>
      <Label text={"سنتي… وراء {سنتي}"} t0={at("سانتي") - 0.1} t1={open - 0.15} pos="bottom" />
      <Label text={"ثم… {شفط}"} t0={suck} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S39 — nobody has filmed it yet. it's a hypothesis. but it explains everything
const CamIcon: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-160} y={-90} width={240} height={180} rx={24} fill="#5E676C" />
    <path d="M80,-40 L170,-90 L170,90 L80,40 Z" fill="#5E676C" />
    <circle cx={-40} cy={0} r={52} fill="#1A2025" stroke="#9AA3A6" strokeWidth={6} />
  </g>
);
export const S39: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("فرضية"), at("تفسر")]} dur={dur}>
        <Board>
          <CamIcon x={960} y={500} s={1.3} />
          {t > at("صور") && <path d="M720,300 L1200,700 M1200,300 L720,700" stroke={C.accent} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={`${prog(t, at("صور"), 0.3)} 1`} />}
        </Board>
      </BoardCam>
      <Label text={"لم يُصوَّر {بعد}"} t0={at("صور") - 0.1} t1={at("فرضية") - 0.15} pos="bottom" />
      <Stamp text="فرضية" t0={at("فرضية") - 0.05} x={1450} y={260} />
      <Label text={"لكنها {تفسّر كل شيء}"} t0={at("تفسر") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S40 — it doesn't need to be faster; it only needs you not to know it's there
export const S40: React.FC = () => {
  const { t, at, dur } = useScene();
  const b = beatTimes([at("يحتاج", 2), at("تدري")], dur);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} frames={[{ z: 1.3, x: 960, y: 760 }, { z: 1.5, x: 1080, y: 780 }, { z: 1.8, x: 1180, y: 780 }]}>
        <ArcticWorld dark={1} light={0.8}>
          <SleepingSeal />
        </ArcticWorld>
        <Svg>
          <GreenlandShark x={720 + t * 8} y={900} s={1.2} id="s40" opacity={0.6} color="#22282B" belly="#2A3134" glint={prog(t, at("تدري"), 0.3)} parasite={false} />
        </Svg>
      </BeatCam>
      <Label text={"ما يحتاج يكون {أسرع}"} t0={at("يحتاج") - 0.1} t1={at("يحتاج", 2) - 0.15} pos="bottom" />
      <Label text={"يكفي أنك {لا تدري}"} t0={at("تدري") - 0.3} pos="bottom" />
    </AbsoluteFill>
  );
};
