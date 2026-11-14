import React from "react";
import { AbsoluteFill } from "remotion";
import { C, clamp, easeInOut, FONT, prog, range, Svg, useScene } from "../lib";
import { Water } from "../components/bg";
import { BeatCam, beatTimes, BoardCam } from "../components/beats";
import { GreenlandShark, Seal } from "../components/arctic";
import { PaperFrame, StickFigure } from "../components/icons";
import { Caption, Chip, ClaimRows, Label, ListBuilder, Stamp, Tag } from "../components/text";
import { Ruler } from "../components/viz";
import { Board, Bubbles, DarkMask, Deep, Diver, Lungs, MapG, mapPt, Pin, Regulator, T, TankGauge } from "../components/kit";

// ------------------------------------------------------------------ S69 — huge, silent, sees you in the dark, eats seals… has it attacked a human?
export const S69: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([at("ساكت"), at("وياكل"), at("هاجم")], dur)} frames={[{ z: 1.0, x: 1300, y: 560 }, { z: 1.06, x: 1320, y: 560 }, { z: 1.12, x: 1340, y: 560 }, { z: 1.25, x: 1420, y: 540 }]}>
        <Deep dim={0.3}>
          <GreenlandShark x={1420} y={620} s={0.9} id="s69" glint={prog(t, at("يشوفك"), 0.3)} />
        </Deep>
      </BeatCam>
      <ClaimRows y={250} gap={140} rows={[{ text: "ضخم", t0: at("ضخم") - 0.1 }, { text: "صامت", t0: at("ساكت") - 0.1 }, { text: "يراك في الظلام", t0: at("يشوفك") - 0.1 }, { text: "يأكل الفقمات", t0: at("فقمات") - 0.1, accent: true }]} />
      <Label text={"هاجم {إنساناً} من قبل؟"} t0={at("هاجم") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S70 — answer: not one confirmed attack
export const S70: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("ولا"), at("مؤكد")]} dur={dur}>
        <Board>
          <text x={960} y={620} textAnchor="middle" fontFamily={FONT.latin} fontSize={300} fill={C.accent} opacity={prog(t, at("ولا") - 0.1, 0.15)}>0</text>
          <T x={960} y={720} size={44} color="#AEB4B7" opacity={prog(t, at("هجوم") - 0.1, 0.2)}>هجمات مؤكدة</T>
        </Board>
      </BoardCam>
      <Label text={"الجواب…"} t0={at("الجواب") - 0.1} t1={at("ولا") - 0.15} pos="bottom" />
      <Label text={"ولا هجوم واحد {مؤكد}"} t0={at("مؤكد") - 0.3} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S71/S72 — an old 19th-century tale of a human leg in a shark's stomach; unverified
const InkShark: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} fill="none" stroke="#3B2F25" strokeWidth={5} strokeLinecap="round">
    <path d="M300,10 C300,-30 260,-50 200,-56 C100,-62 -60,-50 -200,-20 L-250,-10 L-320,-70 L-300,0 L-330,50 L-250,10 C-150,40 50,50 200,40 C260,36 300,30 300,10 Z" />
    <path d="M40,-58 L10,-90 L-20,-56 M-120,-40 L-140,-66 L-160,-36" />
    <circle cx={250} cy={-20} r={5} fill="#3B2F25" />
    <path d="M100,30 C80,60 60,70 40,72" />
  </g>
);
export const S71: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("القرن"), at("ساڨ"), at("بطن")]} dur={dur}>
        <PaperFrame>
          <Svg>
            <InkShark x={1100} y={560} s={1.4} />
            {t > at("ساڨ") - 0.1 && (
              <g opacity={prog(t, at("ساڨ") - 0.1, 0.3)}>
                <ellipse cx={1100} cy={580} rx={170} ry={40} fill="none" stroke="#3B2F25" strokeWidth={3} strokeDasharray="8 8" />
                <path d="M1050,560 L1130,560 L1150,600 L1170,604" stroke="#3B2F25" strokeWidth={9} strokeLinecap="round" fill="none" />
              </g>
            )}
            <StickFigure x={460} y={760} s={1.1} hat point={t > at("رواية") ? 1 : 0} />
          </Svg>
        </PaperFrame>
      </BoardCam>
      <Tag text="القرن التاسع عشر" t0={at("القرن") - 0.1} y={80} light />
      <Label text={"رواية: {ساق إنسان} في بطن قرش"} t0={at("ساڨ") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};
export const S72: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("تأكد"), at("صاحبها")]} dur={dur} step={0.06}>
        <PaperFrame>
          <Svg>
            <InkShark x={1100} y={560} s={1.4} />
            <StickFigure x={460} y={760} s={1.1} hat shake />
          </Svg>
        </PaperFrame>
      </BoardCam>
      <Stamp text="غير مؤكدة" t0={at("تأكد") - 0.05} x={1380} y={260} />
      <Label text={"صاحبها غالباً كان {ميتاً} من قبل"} t0={at("صاحبها") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S73 — divers who met it describe something else
export const S73: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([at("ڨابلوه"), at("شي")], dur)} frames={[{ z: 1.05, x: 900, y: 540 }, { z: 1.2, x: 1000, y: 540 }, { z: 1.35, x: 1100, y: 560 }]}>
        <Deep>
          <GreenlandShark x={1400} y={700} s={0.9} flip id="s73" opacity={0.85} />
          <Diver x={720 + t * 10} y={460} s={0.9} />
          <Bubbles x={880} y={420} n={6} />
        </Deep>
      </BeatCam>
      <Label text={"الغواصون يروون {شيئاً آخر}"} t0={at("يوصفون") - 0.15} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S74 — St. Lawrence River, Canada, since 2003: divers meet them in fairly shallow water
export const S74: React.FC = () => {
  const { t, at, dur } = useScene();
  const dive = at("غواصين") - 0.2;
  if (t < dive) {
    const [px, py] = mapPt("atlantic", "stlawrence", 0, -150);
    return (
      <AbsoluteFill>
        <BeatCam bySeg beats={beatTimes([at("كندا")], dive)} frames={[{ z: 1.5, x: px + 60, y: py }, { z: 1.9, x: px + 40, y: py }]}>
          <Board>
            <MapG k="atlantic" y={-150} hi={["Canada"]} />
            <Pin x={px} y={py} t0={at("سانت") - 0.1} label="نهر سانت لورنس" dy={-40} size={30} />
          </Board>
        </BeatCam>
        <Tag text="كندا · منذ 2003" t0={at("كندا") - 0.1} y={80} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("يصادفون"), at("عميڨة")]} dur={dur} cy={560}>
        <Water kind="ocean" surfaceY={160} rays sky={["#3A4A55", "#7D8F99"]} />
        <Svg>
          <path d="M0,900 C300,870 600,920 960,880 C1300,850 1600,900 1920,870 L1920,1080 L0,1080 Z" fill="#3A3A30" />
          <Diver x={800} y={640} s={0.8} />
          <GreenlandShark x={1300} y={780} s={0.75} flip id="s74" />
          <line x1={1780} x2={1780} y1={170} y2={880} stroke="#E9F4F7" strokeWidth={3} strokeDasharray="10 8" opacity={0.6 * prog(t, at("عميڨة") - 0.2, 0.3)} />
        </Svg>
      </BoardCam>
      <Label text={"في مياه {غير عميقة}"} t0={at("مية") - 0.15} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S75 — they approach slowly, circle around, never take their eyes off them
export const S75: React.FC = () => {
  const { t, at, dur } = useScene();
  const circ = at("وتلف") - 0.1;
  const ang = t < circ ? -2.4 + t * 0.15 : -2.4 + circ * 0.15 + (t - circ) * 0.55;
  const R = range(t, [0, circ], [620, 420], easeInOut);
  const sx = 960 + Math.cos(ang) * R, sy = 560 + Math.sin(ang) * R * 0.55;
  const dir = Math.atan2(Math.cos(ang) * R * 0.55, -Math.sin(ang) * R) * (180 / Math.PI);
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("تڨرب"), circ, at("عيونها")]} dur={dur} cy={560}>
        <Deep>
          <ellipse cx={960} cy={560} rx={420} ry={231} fill="none" stroke={C.accent} strokeWidth={3} strokeDasharray="12 12" opacity={0.5 * prog(t, circ, 0.4)} />
          <Diver x={960} y={540} s={0.65} rot={-8} kick={0.3} />
          <GreenlandShark x={sx} y={sy} s={0.5} rot={dir} id="s75" />
          {t > at("عيونها") - 0.1 && <line x1={sx} y1={sy} x2={1000} y2={530} stroke={C.accent} strokeWidth={3} strokeDasharray="6 10" opacity={0.7} />}
        </Deep>
      </BoardCam>
      <Label text={"تقترب {ببطء}"} t0={at("تڨرب") - 0.1} t1={circ - 0.1} pos="bottom" />
      <Label text={"تدور حولهم… {وتراقب}"} t0={circ} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S76 — no attack. just a long… very long curiosity
export const S76: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([at("فضول"), at("طويل", 2)], dur)} frames={[{ z: 1.2, x: 1100, y: 540 }, { z: 1.4, x: 1200, y: 520 }, { z: 1.6, x: 1280, y: 520 }]}>
        <Deep>
          <Diver x={520} y={520} s={0.8} />
          <GreenlandShark x={1380} y={560} s={1.0} flip id="s76" glint={0.5} />
        </Deep>
      </BeatCam>
      <Chip text="هجوم" t0={at("هجوم") - 0.1} check={false} cross y={160} />
      <Label text={"فضول {طويل… جداً}"} t0={at("فضول") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S77 — back in the water: you, a diver in near-freezing water, poor visibility, a 4 m shark starts circling
export const S77: React.FC = () => {
  const { t, at, dur } = useScene();
  const circ = at("بدا") - 0.1;
  const ang = -0.6 + Math.max(0, t - circ) * 0.6;
  const sx = t < at("وقرش") ? 2300 : range(t, [at("وقرش"), circ], [1900, 1450], easeInOut) + (t > circ ? Math.cos(ang) * 60 - 60 : 0);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([at("غواص"), at("متجمد"), at("الرؤية"), at("وقرش"), at("أربعة"), circ], dur)}
        frames={[{ z: 1.0, x: 960, y: 540 }, { z: 1.1, x: 900, y: 540 }, { z: 1.15, x: 940, y: 540 }, { z: 1.2, x: 980, y: 540 }, { z: 1.2, x: 1200, y: 600 }, { z: 1.2, x: 1300, y: 640 }, { z: 1.3, x: 1100, y: 600 }]}>
        <Deep rays={false}>
          <Diver x={760} y={500} s={0.85} kick={0.6} />
          <Bubbles x={940} y={460} n={7} />
          <GreenlandShark x={sx} y={700} s={0.95} flip id="s77" />
          {t > at("أربعة") - 0.2 && t < circ && <Ruler x1={sx - 470} x2={sx + 410} y={850} t0={at("أربعة") - 0.2} />}
          <DarkMask x={900} y={520} r={range(t, [at("الرؤية") - 0.2, at("الرؤية") + 0.6], [900, 560])} id="dm77" opacity={0.85} />
        </Deep>
      </BeatCam>
      <Svg>
        {[{ k: "الحرارة: ≈ 0°", t0: at("متجمد") - 0.1 }, { k: "الرؤية: ضعيفة", t0: at("الرؤية") - 0.1 }].map((r, i) => t > r.t0 && (
          <g key={i} opacity={prog(t, r.t0, 0.15)}>
            <rect x={1440} y={110 + i * 76} width={440} height={60} rx={8} fill="rgba(6,20,28,0.8)" />
            <T x={1850} y={152 + i * 76} size={32} anchor="start">{r.k}</T>
          </g>
        ))}
      </Svg>
      <Label text={"أنت {غوّاص}"} t0={at("غواص") - 0.1} t1={at("أربعة") - 0.2} pos="bottom" />
      <Label text={"قرش غرينلاند… {4 أمتار}"} t0={at("أربعة") - 0.1} t1={circ - 0.1} pos="bottom" />
      <Label text={"بدأ {يدور حولك}"} t0={circ} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S78–S86 — the three famous tips (list with strike-throughs)
const TIPS = ["اضربه على أنفه", "تظاهر أنك ميت", "اسبح للسطح بأقصى سرعة"];
/** living backdrop behind the tips list: a diver and the shark circling, dimmed */
const TipsBG: React.FC = () => {
  const { t, start } = useScene();
  const T0 = start + t; // continuous across scenes
  const ang = T0 * 0.45;
  return (
    <Deep dim={0.55} rays>
      <Diver x={960} y={560} s={0.6} kick={0.4} opacity={0.5} />
      <GreenlandShark x={960 + Math.cos(ang) * 700} y={600 + Math.sin(ang) * 160} s={0.6} flip={Math.sin(ang) > 0} id="tips" opacity={0.45} parasite={false} />
      <Bubbles x={1080} y={520} n={6} />
    </Deep>
  );
};
const TipList: React.FC<{ appear: number[]; active?: number; struck?: number[]; y?: number }> = ({ appear, active = -1, struck = [], y = 300 }) => (
  <ListBuilder title="3 نصائح مشهورة" items={TIPS} appear={appear} active={active} struck={struck.map((i) => ({ i, t0: -1 }))} y={y} scale={1.1} />
);
export const S78: React.FC = () => {
  const { at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("اضربه"), at("تظاهر"), at("اسبح")]} dur={dur} step={0.08}>
        <TipsBG />
      </BoardCam>
      <TipList appear={[at("اضربه") - 0.1, at("تظاهر") - 0.1, at("اسبح") - 0.1]} />
      <Caption text="للنجاة من القروش" t0={at("للنجاة") - 0.1} x={960} y={250} size={30} />
    </AbsoluteFill>
  );
};
export const S79: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("الحين")]} dur={dur} step={0.08}><TipsBG /></BoardCam>
      <TipList appear={[0, 0, 0]} active={Math.floor(t * 3.2) % 3} />
      <Label text={"اختر {الآن}"} t0={at("اختار") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};
export const S80: React.FC = () => {
  const { at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("اضربه")]} dur={dur} step={0.08}><TipsBG /></BoardCam>
      <TipList appear={[0, 0, 0]} active={0} />
      <Label text={"النصيحة {الأولى}"} t0={at("الأولى") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S81 — thick gloves, ~0°C water, an animal heavier than a horse: the punch moves YOU
export const S81: React.FC = () => {
  const { t, at, dur } = useScene();
  const hit = at("الضربة") - 0.1;
  const a = [at("حرارته"), at("حيوان"), hit, at("بتحركك"), at("وهو")];
  const b = beatTimes(a, dur);
  const recoil = t < hit ? 0 : range(t, [hit, hit + 0.15, hit + 1.4], [0, 1, 1.4], easeInOut);
  const reach = t < hit - 0.4 ? 0 : range(t, [hit - 0.4, hit], [0, 1], easeInOut);
  const dx = reach * 120 - recoil * 260;
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} frames={[{ z: 1.0, x: 960, y: 540 }, { z: 1.1, x: 900, y: 540 }, { z: 1.15, x: 1100, y: 560 }, { z: 1.3, x: 1060, y: 520 }, { z: 1.3, x: 820, y: 520 }, { z: 1.4, x: 1100, y: 540 }]}>
        <Deep rays={false} dim={0.2}>
          <GreenlandShark x={1420 + recoil * 6} y={560} s={1.0} flip id="s81" />
          <Diver x={560 + dx} y={500} s={0.85} kick={recoil > 0 ? 0 : 0.4} />
          {t > hit && t < hit + 0.5 && <circle cx={950} cy={540} r={40 + (t - hit) * 300} fill="none" stroke={C.white} strokeWidth={4} opacity={1 - (t - hit) * 2} />}
          <circle cx={746 + dx} cy={522} r={20} fill="#2A3035" />
        </Deep>
      </BeatCam>
      <Svg>
        {[{ k: "قفازات سميكة", t0: at("بڨفازات") }, { k: "الماء ≈ 0°", t0: at("الصفر") - 0.1 }, { k: "أثقل من حصان", t0: at("حصان") - 0.1 }].map((r, i) => t > r.t0 && t < hit && (
          <g key={i} opacity={prog(t, r.t0, 0.15)}>
            <rect x={1440} y={110 + i * 76} width={440} height={60} rx={8} fill="rgba(6,20,28,0.8)" />
            <T x={1850} y={152 + i * 76} size={32} anchor="start">{r.k}</T>
          </g>
        ))}
      </Svg>
      <Label text={"الضربة تحرّكك {أنت}"} t0={at("بتحركك") - 0.1} t1={at("وهو") - 0.15} pos="bottom" />
      <Chip text="هاجمك؟" t0={at("هاجمك") - 0.3} check={false} cross y={160} />
      <Label text={"وهو أصلاً {لم يهاجمك}"} t0={at("وهو") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};
export const S82: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("سبب")]} dur={dur} step={0.08}><TipsBG /></BoardCam>
      <ListBuilder title="3 نصائح مشهورة" items={TIPS} appear={[0, 0, 0]} struck={[{ i: 0, t0: at("بتعطيه") - 0.1 }]} y={300} scale={1.1} />
      <Label text={"تعطيه {سبباً}"} t0={at("بتعطيه") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};
export const S83: React.FC = () => {
  const { at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("تظاهر")]} dur={dur} step={0.08}><TipsBG /></BoardCam>
      <TipList appear={[0, 0, 0]} active={1} struck={[0]} />
      <Label text={"النصيحة {الثانية}"} t0={at("الثانية") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S84 — worst idea of all: a still, silent body floating in the dark is exactly what it eats
export const S84: React.FC = () => {
  const { t, at, dur } = useScene();
  const a = [at("جسم"), at("يطفو"), at("هذا"), at("ياكله")];
  const b = beatTimes(a, dur);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} frames={[{ z: 1.0, x: 960, y: 560 }, { z: 1.15, x: 960, y: 420 }, { z: 1.25, x: 960, y: 460 }, { z: 1.35, x: 900, y: 700 }, { z: 1.5, x: 980, y: 640 }]}>
        <Deep dim={0.45} rays={false}>
          <Diver x={960} y={380 + Math.sin(t * 0.8) * 5} s={0.85} rot={8} kick={0} />
          <GreenlandShark x={range(t, [0, dur], [560, 760])} y={range(t, [0, dur], [900, 780])} s={1.0} rot={-10} id="s84" opacity={0.8} color="#2C3236" parasite={false} />
        </Deep>
      </BeatCam>
      <Label text={"{أسوأ} فكرة على الإطلاق"} t0={at("أسوأ") - 0.1} t1={at("جسم") - 0.15} pos="bottom" />
      <Label text={"ساكن… صامت… {يطفو}"} t0={at("ساكن") - 0.1} t1={at("هذا") - 0.15} pos="bottom" />
      <Label text={"هذا بالضبط ما {يأكله}"} t0={at("هذا") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S85 — you're not playing dead; you're playing sleeping seal
export const S85: React.FC = () => {
  const { t, at, dur } = useScene();
  const m = prog(t, at("فقمة") - 0.5, 0.6, easeInOut);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([at("تتظاهر", 2), at("فقمة")], dur)} frames={[{ z: 1.2, x: 960, y: 460 }, { z: 1.3, x: 960, y: 450 }, { z: 1.5, x: 960, y: 440 }]}>
        <Deep dim={0.45} rays={false}>
          <g opacity={1 - m}><Diver x={960} y={430} s={0.85} rot={8} kick={0} /></g>
          <g opacity={m}><Seal x={960} y={430} s={1.1} rot={6} you={1} id="s85" /></g>
        </Deep>
      </BeatCam>
      <Label text={"لست {ميتاً}…"} t0={at("ميت") - 0.1} t1={at("تتظاهر", 2) - 0.1} pos="bottom" />
      <Label text={"أنت {فقمة نائمة}"} t0={at("فقمة") - 0.15} pos="bottom" />
    </AbsoluteFill>
  );
};
export const S86: React.FC = () => {
  const { at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("اسبح")]} dur={dur} step={0.08}><TipsBG /></BoardCam>
      <TipList appear={[0, 0, 0]} active={2} struck={[0, 1]} />
      <Label text={"النصيحة {الثالثة}"} t0={at("الثالثة") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S87 — rising fast holding your breath can tear your lungs: the air expands as you rise
export const S87: React.FC = () => {
  const { t, at, dur } = useScene();
  const lung = at("رئتك") - 0.2;
  const inflate = prog(t, at("يتمدد") - 0.3, 1.2, easeInOut);
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("حابس"), lung, at("الهواء"), at("يتمدد")]} dur={dur}>
        <Deep rays>
          <Diver x={560} y={range(t, [0, dur], [860, 300])} s={0.7} rot={-70} kick={1.6} />
          <Bubbles x={600} y={range(t, [0, dur], [700, 200])} n={5} rate={2} />
          {t > lung && (
            <g opacity={prog(t, lung, 0.25)}>
              <circle cx={1280} cy={540} r={300} fill="rgba(6,20,28,0.6)" />
              <Lungs x={1280} y={540} s={1.1} inflate={inflate} danger={prog(t, at("تتمزڨ") - 0.1, 0.3)} />
            </g>
          )}
        </Deep>
      </BoardCam>
      <Label text={"صعود سريع وأنت {حابس نفَسك}"} t0={at("حابس") - 0.1} t1={lung} pos="bottom" />
      <Label text={"الرئة قد {تتمزّق}"} t0={at("تتمزڨ") - 0.2} t1={at("الهواء") - 0.15} pos="bottom" />
      <Label text={"الهواء {يتمدّد} كلما صعدت"} t0={at("الهواء") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S88 — panic breathing drains your air; the regulator can freeze; and it sometimes follows divers up
export const S88: React.FC = () => {
  const { t, at, dur } = useScene();
  const fol = at("والغواصين") - 0.15;
  if (t < fol) {
    const gauge = 1 - prog(t, at("يخلص") - 0.2, 2.0, easeInOut) * 0.75;
    return (
      <AbsoluteFill>
        <BoardCam anchors={[at("يخلص"), at("وفي"), at("منظم"), at("يتجمد")]} dur={fol}>
          <Board>
            <TankGauge x={620} y={520} v={gauge} r={170} />
            <T x={620} y={780} size={36} color="#AEB4B7">الهواء</T>
            <g opacity={prog(t, at("منظم") - 0.4, 0.3)}>
              <Regulator x={1300} y={520} s={1.6} ice={prog(t, at("يتجمد") - 0.2, 0.6)} />
              <T x={1300} y={780} size={36} color="#AEB4B7">منظّم التنفس</T>
            </g>
          </Board>
        </BoardCam>
        <Label text={"التنفّس السريع {يُنفد الهواء}"} t0={at("يخلص") - 0.2} t1={at("منظم") - 0.2} pos="bottom" />
        <Label text={"المنظّم قد {يتجمّد}"} t0={at("يتجمد") - 0.3} pos="bottom" />
      </AbsoluteFill>
    );
  }
  const up = range(t, [fol, dur], [0, 1], easeInOut);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([at("يلحڨهم"), at("أصلا")], dur)} frames={[{ z: 1.0, x: 960, y: 540 }, { z: 1.15, x: 960, y: 500 }, { z: 1.3, x: 900, y: 460 }]}>
        <Water kind="deep" surfaceY={140} rays sky={["#2A3A44", "#6F8A96"]} />
        <Svg>
          <Diver x={760} y={860 - up * 620} s={0.7} rot={-70} kick={1.6} />
          <GreenlandShark x={980} y={1100 - up * 560} s={0.85} rot={-60} id="s88" />
        </Svg>
      </BeatCam>
      <Label text={"وأحياناً {يلحقك} للسطح"} t0={at("يلحڨهم") - 0.15} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S89 — the answer: face it; back to back with your buddy; watch it; ascend slowly
export const S89: React.FC = () => {
  const { t, at, dur } = useScene();
  const pair = at("زميلك") - 0.2;
  const ang = t * 0.35;
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([at("واجهه"), at("ظهرك"), pair, at("وراڨبه"), at("واطلع")], dur)}
        frames={[{ z: 1.0, x: 1300, y: 540 }, { z: 1.05, x: 1300, y: 540 }, { z: 1.1, x: 1320, y: 540 }, { z: 1.15, x: 1340, y: 540 }, { z: 1.2, x: 1340, y: 520 }, { z: 1.25, x: 1340, y: 480 }]}>
        <Deep>
          <g transform={`translate(0,${-prog(t, at("واطلع"), 2.0, (x) => x) * 160})`}>
            <Diver x={1260} y={520} s={0.6} rot={-90} kick={0.3} flip />
            {t > pair && <g opacity={prog(t, pair, 0.3)}><Diver x={1430} y={520} s={0.6} rot={-90} kick={0.3} tint="#2E3B44" you={false} /></g>}
          </g>
          <GreenlandShark x={1340 + Math.cos(ang) * 380} y={760 + Math.sin(ang) * 80} s={0.5} flip={Math.sin(ang) > 0} id="s89" opacity={0.85} />
        </Deep>
      </BeatCam>
      <ClaimRows y={240} gap={150} rows={[{ text: "واجهه", t0: at("واجهه") - 0.1 }, { text: "ظهرك لظهر زميلك", t0: at("ظهرك", 2) - 0.1 }, { text: "راقبه طول الوقت", t0: at("وراڨبه") - 0.1 }, { text: "اصعد ببطء وهدوء", t0: at("واطلع") - 0.1, accent: true }]} />
      <Label text={"الحل؟"} t0={at("إيش") - 0.1} t1={at("واجهه") - 0.1} pos="bottom" />
      <Label text={"لا تعطه {ظهرك} أبداً"} t0={at("تعطيه") - 0.1} t1={pair} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S90 — then get out fast: a diver hanging at the surface looks, from below… like a seal
export const S90: React.FC = () => {
  const { t, at, dur } = useScene();
  const ghost = prog(t, at("زي") - 0.2, 0.5);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([at("لأن"), at("يبان"), at("فقمة")], dur)} frames={[{ z: 1.0, x: 960, y: 500 }, { z: 1.15, x: 960, y: 420 }, { z: 1.35, x: 960, y: 360 }, { z: 1.6, x: 960, y: 330 }]}>
        <Water kind="deep" surfaceY={260} rays sky={["#4C6070", "#9FB4BE"]} />
        <Svg>
          <g transform="translate(960,330)">
            <g opacity={1 - ghost * 0.5}><Diver x={0} y={0} s={0.75} rot={0} kick={0.25} /></g>
          </g>
          {ghost > 0 && <g opacity={ghost * 0.85}><Seal x={980} y={340} s={1.15} id="s90" /></g>}
          <GreenlandShark x={700} y={960} s={0.8} rot={-12} id="s90s" opacity={0.6} color="#2A3034" parasite={false} />
        </Svg>
      </BeatCam>
      <Label text={"ثم اخرج {بسرعة}"} t0={at("اطلع") - 0.1} t1={at("يبان") - 0.15} pos="bottom" />
      <Label text={"من تحت… تبدو {كفقمة}"} t0={at("يبان") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};
