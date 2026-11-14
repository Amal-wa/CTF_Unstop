import React from "react";
import { AbsoluteFill } from "remotion";
import { C, clamp, easeInOut, FONT, prog, range, rnd, Svg, useScene } from "../lib";
import { Water } from "../components/bg";
import { BeatCam, beatTimes, BoardCam } from "../components/beats";
import { GreenlandShark } from "../components/arctic";
import { Caption, Label, Stamp, Tag } from "../components/text";
import { IconArray } from "../components/viz";
import { FootageSlot } from "../components/footage";
import { Board, Deep, Hook, MapG, mapPt, Pin, T } from "../components/kit";
import { ArcticWorld, HX, SleepingSeal } from "./ch1";

const MY = 30, MX = 410, MW = 1100; // atlantic map placement (whole Atlantic, Belize → pole fits the frame)

// ------------------------------------------------------------------ S106 — and still we don't know where it's born
export const S106: React.FC = () => {
  const { t, at, dur } = useScene();
  const qs = [[820, 360], [1000, 250], [1180, 470], [900, 560]];
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("نعرف"), at("ينولد")]} dur={dur} cy={480}>
        <Board>
          <MapG k="atlantic" x={MX} w={MW} y={MY} hi={["Greenland"]} />
          {qs.map(([x, y], i) => t > at("نعرف") - 0.2 + i * 0.15 && <T key={i} x={x} y={y} size={90} color={C.accent} opacity={prog(t, at("نعرف") - 0.2 + i * 0.15, 0.15)}>؟</T>)}
        </Board>
      </BoardCam>
      <Label text={"لا نعرف أين {يولد}"} t0={at("وين") - 0.2} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S107 — only one pregnant female ever confirmed, in 1957, carrying ten pups
export const S107: React.FC = () => {
  const { t, at, dur } = useScene();
  const pups = at("عشرة") - 0.2;
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("وحدة"), at("سنة"), pups]} dur={dur}>
        <Board>
          <GreenlandShark x={960} y={420} s={0.9} id="s107" opacity={prog(t, 0.1, 0.3)} />
          {t > pups && (
            <g transform="translate(560,760)">
              <IconArray n={10} cols={10} x={0} y={0} dx={88} dy={0} t0={pups} fill={0.8}
                render={() => <path d="M30,2 C30,-5 24,-8 16,-9 C2,-10 -14,-8 -24,-4 L-30,-10 L-28,0 L-32,8 L-24,4 C-12,8 4,9 16,8 C24,7 30,6 30,2 Z" fill={C.accent} />} />
            </g>
          )}
        </Board>
      </BoardCam>
      <Tag text="1957" t0={at("سنة") - 0.1} y={80} />
      <Label text={"أنثى حامل {واحدة} فقط"} t0={at("وحدة") - 0.1} t1={pups} pos="bottom" />
      <Label text={"تحمل {10 صغار}"} t0={pups + 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S108 — 2022: hooked near Belize in the Caribbean, likely this species
export const S108: React.FC = () => {
  const { t, at, dur } = useScene();
  const [bx, by] = mapPt("atlantic", "belize", MX, MY, MW);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([at("صنارة"), at("بيليز"), at("قرش")], dur)} frames={[{ z: 1.0, x: 960, y: 540 }, { z: 1.3, x: bx + 150, y: by - 80 }, { z: 1.7, x: bx + 100, y: by - 40 }, { z: 1.9, x: bx + 80, y: by - 30 }]}>
        <Board>
          <MapG k="atlantic" x={MX} w={MW} y={MY} hi={["Belize"]} />
          <Pin x={bx} y={by} t0={at("بيليز") - 0.1} label="بيليز" dy={-36} size={30} />
          {t > at("صنارة") - 0.2 && <g opacity={prog(t, at("صنارة") - 0.2, 0.2)}><Hook x={bx + 60} y={by - 4} s={0.35} line={90} /></g>}
        </Board>
      </BeatCam>
      <Tag text="2022 · البحر الكاريبي" t0={at("ألفين") - 0.1} y={80} />
      <Label text={"قرش يُرجَّح أنه {من هذا النوع}"} t0={at("يرجحون") - 0.2} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S109 — thousands of kilometres from the pole
export const S109: React.FC = () => {
  const { t, at, dur } = useScene();
  const [bx, by] = mapPt("atlantic", "belize", MX, MY, MW);
  const [px, py] = mapPt("atlantic", "pole", MX, MY, MW);
  const p = prog(t, at("بعد") - 0.2, 1.2, easeInOut);
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("آلاف"), at("القطب")]} dur={dur} cy={480}>
        <Board>
          <MapG k="atlantic" x={MX} w={MW} y={MY} hi={["Belize", "Greenland"]} />
          <Pin x={bx} y={by} t0={0} />
          <path d={`M${bx},${by} Q${(bx + px) / 2 - 300},${(by + py) / 2} ${bx + (px - bx) * p},${by + (py - by) * p}`} stroke={C.accent} strokeWidth={6} strokeDasharray="16 12" fill="none" />
          {p > 0.95 && <Pin x={px} y={py + 40} t0={at("القطب") - 0.1} label="القطب" dy={60} size={30} />}
        </Board>
      </BoardCam>
      <Label text={"على بعد {آلاف الكيلومترات}"} t0={at("آلاف") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S110 — an Arctic shark beside tropical reefs: tourists above in warm water; below, in the cold dark…
const Coral: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#C98A6A" }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M0,0 L0,-80 M0,-50 L-40,-110 M0,-60 L40,-120 M-40,-110 L-60,-150 M40,-120 L70,-150" stroke={c} strokeWidth={18} strokeLinecap="round" fill="none" />
    <ellipse cx={-90} cy={-20} rx={50} ry={34} fill="#B07AA0" />
    <ellipse cx={90} cy={-24} rx={60} ry={30} fill="#D9B062" />
  </g>
);
const Snorkeler: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const { t } = useScene();
  return (
    <g transform={`translate(${x},${y + Math.sin(t * 1.5 + x) * 4}) scale(${s})`}>
      <rect x={-80} y={-14} width={140} height={30} rx={14} fill="#2F4A5A" />
      <circle cx={80} cy={0} r={18} fill={C.skin} />
      <path d={`M-80,0 L-140,${Math.sin(t * 4 + x) * 10}`} stroke={C.skin} strokeWidth={12} strokeLinecap="round" />
      <path d="M90,-14 L96,-46" stroke="#E07A1F" strokeWidth={6} />
    </g>
  );
};
export const S110: React.FC = () => {
  const { t, at, dur } = useScene();
  const a = [at("جنب"), at("فوڨ"), at("يسبحون"), at("وتحتهم"), at("الظلام"), at("يدرون")];
  const b = beatTimes(a, dur);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} frames={[{ z: 1.0, x: 960, y: 540 }, { z: 1.1, x: 960, y: 480 }, { z: 1.2, x: 900, y: 300 }, { z: 1.3, x: 860, y: 260 }, { z: 1.3, x: 960, y: 760 }, { z: 1.45, x: 1000, y: 860 }, { z: 1.6, x: 1060, y: 860 }]}>
        <Water kind="ocean" surfaceY={140} rays sky={["#7FB2C8", "#D9EEF2"]} />
        <Svg>
          <defs>
            <linearGradient id="cold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#000" stopOpacity="0" />
              <stop offset="0.45" stopColor="#020A10" stopOpacity="0.85" />
              <stop offset="1" stopColor="#000" stopOpacity="0.97" />
            </linearGradient>
          </defs>
          <rect x={0} y={140} width={1920} height={940} fill="#1A8FA0" opacity={0.25} />
          {[220, 520, 1300, 1620].map((x, i) => <Coral key={i} x={x} y={560} s={0.9 + (i % 2) * 0.2} c={i % 2 ? "#E08A6A" : "#C9A0C0"} />)}
          <rect x={0} y={560} width={1920} height={20} fill="#C9B07A" opacity={0.5} />
          {[600, 1000, 1400].map((x, i) => <Snorkeler key={i} x={x} y={150} s={0.9} />)}
          <rect x={0} y={580} width={1920} height={520} fill="url(#cold)" />
          <GreenlandShark x={range(t, [0, dur], [880, 1000])} y={900} s={0.95} id="s110" color="#2C3236" belly="#333A3D" opacity={0.85} glint={prog(t, at("يدرون"), 0.3)} parasite={false} />
        </Svg>
      </BeatCam>
      <Label text={"قرش قطبي… قرب {شعاب استوائية}"} t0={at("جنب") - 0.1} t1={at("فوڨ") - 0.15} pos="bottom" />
      <Label text={"فوقها: سيّاح في {ماء دافئ}"} t0={at("يسبحون") - 0.15} t1={at("وتحتهم") - 0.15} pos="top" />
      <Label text={"وتحتهم… {في الظلام البارد}"} t0={at("وتحتهم") - 0.1} t1={at("يدرون") - 0.2} pos="bottom" />
      <Label text={"شيء {لا يدرون} بوجوده"} t0={at("يدرون") - 0.2} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S111–S113 — remember the seal? it was right: nothing was faster. speed was never the problem.
export const S111: React.FC = () => {
  const { at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([], dur)} frames={[{ z: 1.2, x: HX - 80, y: 560 }]}>
        <ArcticWorld><SleepingSeal you={0.6} /></ArcticWorld>
      </BeatCam>
      <Label text={"تذكّر {الفقمة}؟"} t0={at("الفقمة") - 0.3} pos="bottom" />
    </AbsoluteFill>
  );
};
export const S112: React.FC = () => {
  const { at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([at("متأكدة"), at("وكانت")], dur)} frames={[{ z: 1.25, x: HX - 60, y: 560 }, { z: 1.4, x: HX - 40, y: 560 }, { z: 1.6, x: HX, y: 520 }]}>
        <ArcticWorld><SleepingSeal you={0.6} /></ArcticWorld>
      </BeatCam>
      <Label text={"لا شيء هنا {أسرع منها}"} t0={at("أسرع") - 0.2} t1={at("وكانت") - 0.15} pos="bottom" />
      <Stamp text="صحيح" t0={at("حق") - 0.1} x={1460} y={220} color={C.hud} fill="rgba(0,20,20,0.35)" />
      <Label text={"وكانت {على حق}"} t0={at("وكانت") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};
export const S113: React.FC = () => {
  const { t, at, dur } = useScene();
  const b = beatTimes([at("السرعة"), at("هالقرش"), at("يحتاج", 2), at("تدري")], dur);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} frames={[{ z: 1.2, x: HX - 100, y: 600 }, { z: 1.3, x: HX - 100, y: 700 }, { z: 1.4, x: 1050, y: 800 }, { z: 1.55, x: 1100, y: 800 }, { z: 1.8, x: 1180, y: 780 }]}>
        <ArcticWorld dark={1} light={0.8}><SleepingSeal /></ArcticWorld>
        <Svg>
          <GreenlandShark x={700 + t * 10} y={range(t, [0, dur], [960, 900])} s={1.2} id="s113" opacity={0.6} color="#22282B" belly="#2A3134" glint={prog(t, at("تدري"), 0.3)} parasite={false} />
        </Svg>
      </BeatCam>
      <Label text={"المشكلة لم تكن {السرعة}"} t0={at("السرعة") - 0.2} t1={at("هالقرش") - 0.15} pos="bottom" />
      <Label text={"ما يحتاج يكون {أسرع منك}"} t0={at("هالقرش") - 0.1} t1={at("يحتاج", 2) - 0.15} pos="bottom" />
      <Label text={"يكفي أنك {لا تدري} أنه موجود"} t0={at("يحتاج", 2) - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S114 — somewhere under the ice right now, a huge tail moves once every seven seconds… since before your great-grandfather was born
export const S114: React.FC = () => {
  const { t, at, dur } = useScene();
  const under = at("فيه") - 0.15;
  if (t < under) {
    return (
      <AbsoluteFill>
        <FootageSlot slot="ice_now"><Deep /></FootageSlot>
        <Tag text="الآن" t0={at("الحين") - 0.2} y={80} />
        <Label text={"في مكان ما… {تحت الجليد}"} t0={at("تحت") - 0.1} pos="bottom" />
      </AbsoluteFill>
    );
  }
  const ring = clamp((t - under) / 7);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([at("ضخم"), at("سبع"), at("بدا"), at("جد")], dur)} frames={[{ z: 1.0, x: 960, y: 540 }, { z: 1.2, x: 760, y: 560 }, { z: 1.4, x: 620, y: 580 }, { z: 1.4, x: 760, y: 600 }, { z: 1.4, x: 960, y: 600 }]}>
        <Water kind="deep" surfaceY={120} sky={["#0E1B27", "#1E2A33"]} />
        <Svg>
          <rect x={0} y={0} width={1920} height={150} fill="#9FBAC4" opacity={0.85} />
          <rect x={0} y={150} width={1920} height={18} fill="#4D6F7C" opacity={0.7} />
          <GreenlandShark x={1150} y={620} s={1.4} id="s114" swim={1} />
        </Svg>
      </BeatCam>
      <Svg>
        <circle cx={1640} cy={260} r={90} fill="rgba(6,20,28,0.78)" />
        <circle cx={1640} cy={260} r={70} fill="none" stroke="#2A3035" strokeWidth={14} />
        <circle cx={1640} cy={260} r={70} fill="none" stroke={C.accent} strokeWidth={14} pathLength={1} strokeDasharray={`${ring} 1`} transform="rotate(-90 1640 260)" />
        <text x={1640} y={278} textAnchor="middle" fontFamily={FONT.latin} fontSize={48} fill={C.white}>{Math.min(7, Math.floor(t - under) + 1)}</text>
      </Svg>
      <Label text={"ذيل ضخم… كل {7 ثوانٍ}"} t0={at("ضخم") - 0.1} t1={at("بدا") - 0.15} pos="bottom" />
      <Label text={"من قبل أن يولد {جدّ جدّك}"} t0={at("ڨبل") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S115 — and it never hurried. Not once.
export const S115: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([], dur)} frames={[{ z: 1.15, x: 1000, y: 560 }]}>
        <Deep dim={0.3}>
          <GreenlandShark x={1000 + t * 30} y={600} s={1.1} id="s115" />
        </Deep>
      </BeatCam>
      <Label text={"ولم {يستعجل} أبداً"} t0={at("استعجل") - 0.2} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S116 — ending: alone → eye detail → drift → slow fade; small question for the comments
export const S116: React.FC = () => {
  const { t, at, dur } = useScene();
  const b = beatTimes([at("طريڨه"), at("اكتبه"), at("كلها")], dur);
  const fade = prog(t, dur - 2.2, 2.2, easeInOut);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} frames={[{ z: 1.0, x: 960, y: 560 }, { z: 1.35, x: 1250, y: 520 }, { z: 1.35, x: 900, y: 580 }, { z: 1.45, x: 700, y: 600 }]}>
        <Deep dim={0.35 + 0.3 * prog(t, 2, 4)}>
          <GreenlandShark x={980 + t * 25} y={600} s={1.0} id="s116" />
        </Deep>
      </BeatCam>
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
      <div style={{ position: "absolute", left: 960, top: 960, transform: "translate(-50%,-50%)", fontFamily: FONT.head, fontWeight: 900, fontSize: 34, color: "#D5D8D9", direction: "rtl", whiteSpace: "pre", opacity: prog(t, at("الحيوان") - 0.2, 0.2) * (1 - fade * 0.6), textShadow: "0 2px 10px rgba(0,0,0,0.9)" }}>
        أي كائن نضعك في طريقه <span style={{ color: C.accent }}>المرة القادمة؟</span>
      </div>
      <Caption text="اكتبه في التعليقات" t0={at("اكتبه") - 0.1} x={960} y={1012} size={26} />
    </AbsoluteFill>
  );
};
