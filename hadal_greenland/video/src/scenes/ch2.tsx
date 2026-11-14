import React from "react";
import { AbsoluteFill } from "remotion";
import { C, clamp, easeInOut, FONT, prog, range, Svg, useScene } from "../lib";
import { BeatCam, beatTimes, BoardCam } from "../components/beats";
import { GreenlandShark } from "../components/arctic";
import { Horse } from "../components/icons";
import { Caption, Chip, Label, Tag } from "../components/text";
import { Ruler } from "../components/viz";
import { FootageSlot } from "../components/footage";
import { Board, Deep, Horse2, LyingMan, MapG, mapPt, Pin, T, TagDevice, Walker } from "../components/kit";
import { Zzz as Z2 } from "../components/arctic";

/** Greenland shark whose BODY spans [x1,x2] (snout at x2), centred vertically on y */
export const SharkSpan: React.FC<{ x1: number; x2: number; y: number; id: string; flip?: boolean; opacity?: number; still?: boolean; color?: string }> = ({ x1, x2, y, id, flip, opacity = 1, still, color }) => {
  const s = (x2 - x1) / 928;
  const cx = (x1 + x2) / 2 + (flip ? -52 : 52) * s;
  return <GreenlandShark x={cx} y={y} s={s} id={id} flip={flip} opacity={opacity} still={still} color={color} />;
};

// ------------------------------------------------------------------ S17 — three men head to foot = 5 m
export const S17: React.FC = () => {
  const { t, at, dur } = useScene();
  const a = [at("ثلاثة"), at("راس"), at("هذا"), at("أكبر"), at("خمسة")];
  const b = beatTimes(a, dur);
  const L = 440, X0 = 300, FLOOR = 760;
  const men = [at("ثلاثة"), at("رجال"), at("ممددين")];
  const sh = prog(t, at("هذا") - 0.2, 0.8, easeInOut);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} subZ={1.06} subDx={40}
        frames={[{ z: 1.0, x: 960, y: 560 }, { z: 1.05, x: 960, y: 600 }, { z: 1.35, x: X0 + L + 40, y: FLOOR - 30 }, { z: 1.12, x: 960, y: 560 }, { z: 1.2, x: 1100, y: 560 }, { z: 1.25, x: 960, y: 620 }]}>
        <Board>
          <line x1={120} x2={1800} y1={FLOOR + 30} y2={FLOOR + 30} stroke="#3A464E" strokeWidth={4} />
          {men.map((m, i) => t >= m - 0.05 && <LyingMan key={i} x={X0 + i * L} y={FLOOR} L={L} opacity={prog(t, m - 0.05, 0.15)} />)}
          {t > at("راس") && [1, 2].map((i) => <circle key={i} cx={X0 + i * L} cy={FLOOR} r={46} fill="none" stroke={C.accent} strokeWidth={4} opacity={prog(t, at("راس"), 0.2)} />)}
          <g opacity={sh} transform={`translate(${(1 - sh) * -200},0)`}>
            <SharkSpan x1={X0} x2={X0 + 3 * L} y={430} id="s17" />
          </g>
          <Ruler x1={X0} x2={X0 + 3 * L} y={880} t0={at("خمسة") - 0.2} />
        </Board>
      </BeatCam>
      <Label text={"3 رجال = {5 أمتار}"} t0={at("خمسة") - 0.1} pos="bottom" />
      <Tag text="أكبر قرش في دراسة العمر" t0={at("أكبر")} y={70} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S18 — most adults 2.5–4.5 m; the big ones heavier than a horse
export const S18: React.FC = () => {
  const { t, at, dur } = useScene();
  const heavy = at("أثڨل");
  if (t < heavy - 0.6) {
    const M = (m: number) => 360 + m * 240;
    const p = prog(t, at("بين") - 0.1, 0.6, easeInOut);
    return (
      <AbsoluteFill>
        <BoardCam anchors={[at("بين"), at("وأربعة")]} dur={heavy - 0.6}>
          <Board>
            <line x1={M(0)} x2={M(5)} y1={640} y2={640} stroke="#C8CCCE" strokeWidth={4} />
            {[0, 1, 2, 3, 4, 5].map((m) => (
              <g key={m}>
                <line x1={M(m)} x2={M(m)} y1={628} y2={652} stroke="#C8CCCE" strokeWidth={3} />
                <text x={M(m)} y={694} textAnchor="middle" fontFamily={FONT.latin} fontSize={28} fill="#AEB4B7">{m}</text>
              </g>
            ))}
            <T x={M(5) + 60} y={650} size={30} color="#AEB4B7">م</T>
            <rect x={M(2.5)} y={560} width={(M(4.5) - M(2.5)) * p} height={56} rx={10} fill="rgba(195,20,31,0.3)" stroke={C.accent} strokeWidth={3} />
            {p > 0.5 && <SharkSpan x1={M(0.2)} x2={M(0.2) + (M(3.5) - M(0))} y={420} id="s18" opacity={prog(t, at("بين"), 0.4)} />}
          </Board>
        </BoardCam>
        <Label text={"أغلب الكبار: {2.5 – 4.5 م}"} t0={at("مترين") - 0.1} pos="bottom" />
      </AbsoluteFill>
    );
  }
  // seesaw: shark heavier than a horse
  const tilt = range(t, [heavy - 0.4, heavy + 0.6], [0, 9], easeInOut);
  return (
    <AbsoluteFill>
      <BoardCam anchors={[heavy, at("حصان")]} dur={dur}>
        <Board>
          <path d="M960,700 L910,800 L1010,800 Z" fill="#5E676C" />
          <g transform={`rotate(${-tilt} 960 700)`}>
            <rect x={360} y={688} width={1200} height={20} rx={8} fill="#8E979B" />
            <Horse2 x={1330} y={688} s={0.75} />
            <SharkSpan x1={380} x2={900} y={640} id="s18b" flip={false} still />
          </g>
        </Board>
      </BoardCam>
      <Label text={"أثقل من {حصان}"} t0={heavy - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S19 — grey like a wet stone, tiny fins
const WetStone: React.FC<{ x: number; y: number; p: number }> = ({ x, y, p }) => (
  <g transform={`translate(${x},${y}) scale(${0.8 + 0.2 * p})`} opacity={p}>
    <path d="M-120,30 C-130,-30 -60,-80 20,-76 C100,-72 140,-20 126,30 C112,72 -100,80 -120,30 Z" fill="#4E5356" />
    <path d="M-70,-40 C-40,-60 10,-62 40,-52" stroke="#AEB8BC" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.7} />
    <circle cx={60} cy={-30} r={6} fill="#D8E2E5" opacity={0.8} />
    <circle cx={-80} cy={10} r={4} fill="#D8E2E5" opacity={0.6} />
  </g>
);
export const S19: React.FC = () => {
  const { t, at, dur } = useScene();
  const fin = at("وزعانفه");
  const a = [at("حجر"), fin, at("صغيرة"), at("كأن")];
  const b = beatTimes(a, dur);
  // shark at (960,560), s=1.3 → fins in screen space
  const P = (ux: number, uy: number) => [960 + (ux - 590) * 1.3, 560 + (uy - 190) * 1.3];
  const pec = P(790, 300), d1 = P(560, 72), d2 = P(372, 100);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} frames={[{ z: 1.1, x: 960, y: 560 }, { z: 1.6, x: 1060, y: 540 }, { z: 1.6, x: pec[0], y: pec[1] - 40 }, { z: 1.6, x: d1[0], y: d1[1] + 60 }, { z: 1.6, x: d2[0] + 80, y: d2[1] + 60 }]}>
        <Deep>
          <GreenlandShark x={960} y={560} s={1.3} id="s19" />
          <WetStone x={1260} y={380} p={prog(t, at("حجر") - 0.1, 0.3) * (1 - prog(t, fin - 0.2, 0.3))} />
          {[pec, d1, d2].map((q, i) => t > fin + i * 0.35 && <circle key={i} cx={q[0]} cy={q[1]} r={70} fill="none" stroke={C.accent} strokeWidth={5} opacity={prog(t, fin + i * 0.35, 0.15)} />)}
        </Deep>
      </BeatCam>
      <Label text={"رمادي… كحجر {مبلول}"} t0={at("حجر") - 0.1} t1={fin - 0.15} pos="bottom" />
      <Label text={"زعانف {صغيرة} جداً"} t0={at("صغيرة") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S20 — scientific name: "sleepy small-head"
export const S20: React.FC = () => {
  const { t, at, dur } = useScene();
  const a = [at("النعسان"), at("صغير"), at("اسم"), at("لوحش")];
  const b = beatTimes(a, dur);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} frames={[{ z: 1.0, x: 960, y: 600 }, { z: 1.15, x: 1100, y: 600 }, { z: 1.3, x: 1240, y: 600 }, { z: 1.3, x: 1100, y: 640 }, { z: 1.3, x: 800, y: 640 }]}>
        <Deep>
          <GreenlandShark x={960} y={660} s={1.2} id="s20" />
          {t > at("النعسان") && <Z2 x={1430} y={540} t0={at("النعسان")} />}
          {t > at("صغير") && <circle cx={1440} cy={600} r={80} fill="none" stroke={C.accent} strokeWidth={5} opacity={prog(t, at("صغير"), 0.15)} />}
        </Deep>
      </BeatCam>
      <div style={{ position: "absolute", left: 960, top: 130, transform: "translate(-50%,-50%)", fontFamily: FONT.latin, fontSize: 52, color: C.white, opacity: prog(t, 0.2, 0.2), whiteSpace: "pre", direction: "ltr" }}>
        <span style={{ color: t > at("النعسان") ? C.accent : C.white }}>Somniosus</span> <span style={{ color: t > at("صغير") ? C.accent : C.white }}>microcephalus</span>
      </div>
      <Label text={"{النعسان} صغير الرأس"} t0={at("النعسان") - 0.1} t1={at("لوحش") - 0.15} pos="bottom" />
      <Label text={"اسم لطيف… لوحش {5 أمتار}"} t0={at("لوحش") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S21 — so how fast does it move?
const Gauge: React.FC<{ x: number; y: number; v: number; max?: number; r?: number; label?: string }> = ({ x, y, v, max = 10, r = 300, label }) => {
  const ang = Math.PI * (1 - Math.min(1, v / max));
  return (
    <g>
      <path d={`M${x - r},${y} A${r},${r} 0 0 1 ${x + r},${y}`} stroke="#2A3035" strokeWidth={34} fill="none" strokeLinecap="round" />
      <path d={`M${x - r},${y} A${r},${r} 0 0 1 ${x + r * Math.cos(ang)},${y - r * Math.sin(ang)}`} stroke={C.accent} strokeWidth={34} fill="none" strokeLinecap="round" />
      {Array.from({ length: max + 1 }).map((_, i) => {
        const a2 = Math.PI * (1 - i / max);
        return <text key={i} x={x + (r - 70) * Math.cos(a2)} y={y - (r - 70) * Math.sin(a2) + 10} textAnchor="middle" fontFamily={FONT.latin} fontSize={24} fill="#8E979B">{i}</text>;
      })}
      <line x1={x} y1={y} x2={x + (r - 40) * Math.cos(ang)} y2={y - (r - 40) * Math.sin(ang)} stroke={C.white} strokeWidth={8} strokeLinecap="round" />
      <circle cx={x} cy={y} r={18} fill={C.white} />
      {label && <T x={x} y={y + 80} size={40} color="#AEB4B7">{label}</T>}
    </g>
  );
};
export const S21: React.FC = () => {
  const { t, at, dur } = useScene();
  const v = 5 + Math.sin(t * 6) * 4.5;
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("بأي")]} dur={dur} cy={560}>
        <Board>
          <Gauge x={960} y={680} v={v} label="كم / ساعة" />
          <T x={960} y={520} size={150} color={C.accent} opacity={prog(t, at("سرعة"), 0.15)}>؟</T>
        </Board>
      </BoardCam>
      <Label text={"بأي {سرعة}؟"} t0={at("بأي") - 0.1} pos="top" size={60} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S22 — 2012: tags on six sharks near Svalbard, Norway (footage → tags → map)
export const S22: React.FC = () => {
  const { t, at, dur } = useScene();
  const tagT = at("أجهزة") - 0.1, mapT = at("جزر") - 0.25;
  if (t < tagT) {
    return (
      <AbsoluteFill>
        <FootageSlot slot="ice_svalbard">
          <Deep />
        </FootageSlot>
        <Tag text="2012 · القطب الشمالي" t0={0.2} y={80} />
        <Label text={"فريق من {العلماء}"} t0={at("فريڨ") - 0.1} pos="bottom" />
      </AbsoluteFill>
    );
  }
  if (t < mapT) {
    return (
      <AbsoluteFill>
        <BoardCam anchors={[at("ستة")]} dur={mapT}>
          <Deep>
            {Array.from({ length: 6 }).map((_, i) => {
              const on = t >= at("ستة") - 0.1 + i * 0.12 || i === 0;
              const cx = 520 + (i % 3) * 440, cy = 400 + Math.floor(i / 3) * 260;
              return (
                on && (
                  <g key={i} opacity={i === 0 ? 1 : prog(t, at("ستة") - 0.1 + i * 0.12, 0.15)}>
                    <GreenlandShark x={cx} y={cy} s={0.4} id={`s22_${i}`} parasite={false} />
                    <TagDevice x={cx - 20} y={cy - 40} s={0.8} />
                  </g>
                )
              );
            })}
          </Deep>
        </BoardCam>
        <Label text={"أجهزة تتبع على {6 قروش}"} t0={at("ستة") - 0.1} pos="bottom" />
      </AbsoluteFill>
    );
  }
  const [sx, sy] = mapPt("north", "svalbard", 0, 160);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([at("النرويج") - 0], dur)} frames={[{ z: 1.3, x: sx - 100, y: sy + 120 }, { z: 1.6, x: sx - 60, y: sy + 140 }]}>
        <Board>
          <MapG k="north" y={160} hi={["Norway"]} />
          <Pin x={sx} y={sy} t0={mapT + 0.1} label="سفالبارد" dy={-36} />
        </Board>
      </BeatCam>
      <Tag text="سفالبارد · النرويج" t0={mapT} y={80} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S23 — normal speed ≈ 1.25 km/h, slower than you walking around looking for your phone
export const S23: React.FC = () => {
  const { t, at, dur } = useScene();
  const race = at("أبطأ") - 0.3;
  if (t < race) {
    const p = prog(t, at("سرعته"), 1.0, easeInOut);
    return (
      <AbsoluteFill>
        <BoardCam anchors={[at("سرعته"), at("كيلو")]} dur={race}>
          <Board>
            <Gauge x={960} y={700} v={1.25 * p} label="كم / ساعة" />
            <text x={960} y={470} textAnchor="middle" fontFamily={FONT.latin} fontSize={120} fill={C.white} opacity={prog(t, at("كيلو") - 0.2, 0.2)}>≈ 1.25</text>
          </Board>
        </BoardCam>
        <Label text={"السرعة العادية: {≈ 1.25 كم/س}"} t0={at("كيلو") - 0.1} pos="bottom" />
      </AbsoluteFill>
    );
  }
  const lt = t - race;
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("تمشي") - 0, at("جوالك")]} dur={dur} cy={540}>
        <Board>
          <line x1={200} x2={1720} y1={500} y2={500} stroke="#3A464E" strokeWidth={3} />
          <line x1={200} x2={1720} y1={820} y2={820} stroke="#3A464E" strokeWidth={3} />
          <Walker x={300 + lt * 150} y={480} s={1.2} phone speed={0.45} />
          <GreenlandShark x={480 + lt * 45} y={720} s={0.55} id="s23" />
          <T x={1600} y={300} size={34} anchor="start" color="#AEB4B7">أنت (تبحث عن جوالك)</T>
          <T x={1600} y={620} size={34} anchor="start" color={C.accent}>قرش غرينلاند</T>
        </Board>
      </BoardCam>
      <Label text={"أبطأ منك وأنت تدوّر {جوالك}"} t0={at("جوالك") - 0.6} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S24 — one tail beat every ~7 s
export const S24: React.FC = () => {
  const { t, at, dur } = useScene();
  const ring = prog(t, 0, 7, (x) => x);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([at("مرة"), at("سبع")], dur)} frames={[{ z: 1.3, x: 760, y: 560 }, { z: 1.55, x: 640, y: 560 }, { z: 1.55, x: 760, y: 520 }]}>
        <Deep>
          <GreenlandShark x={1180} y={560} s={1.3} id="s24" />
        </Deep>
      </BeatCam>
      <Svg>
        <circle cx={1640} cy={230} r={90} fill="rgba(6,20,28,0.78)" />
        <circle cx={1640} cy={230} r={70} fill="none" stroke="#2A3035" strokeWidth={14} />
        <circle cx={1640} cy={230} r={70} fill="none" stroke={C.accent} strokeWidth={14} pathLength={1} strokeDasharray={`${ring} 1`} transform="rotate(-90 1640 230)" />
        <text x={1640} y={248} textAnchor="middle" fontFamily={FONT.latin} fontSize={48} fill={C.white}>{Math.min(7, Math.floor(t) + 1)}</text>
      </Svg>
      <Label text={"ضربة ذيل كل {7 ثوانٍ}"} t0={at("سبع") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S25 — fastest burst recorded: under 3 km/h
export const S25: React.FC = () => {
  const { t, at, dur } = useScene();
  const p = prog(t, at("اندفاعة"), 1.2, easeInOut);
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("اندفاعة"), at("أڨل")]} dur={dur}>
        <Board>
          <Gauge x={960} y={700} v={2.8 * p + Math.sin(t * 20) * 0.04 * p} label="كم / ساعة" />
          {t > at("أڨل") - 0.1 && (() => {
            const a2 = Math.PI * (1 - 3 / 10);
            return (
              <g opacity={prog(t, at("أڨل") - 0.1, 0.2)}>
                <line x1={960 + 250 * Math.cos(a2)} y1={700 - 250 * Math.sin(a2)} x2={960 + 350 * Math.cos(a2)} y2={700 - 350 * Math.sin(a2)} stroke={C.white} strokeWidth={6} />
                <text x={960 + 400 * Math.cos(a2)} y={700 - 400 * Math.sin(a2)} textAnchor="middle" fontFamily={FONT.latin} fontSize={44} fill={C.white}>3</text>
              </g>
            );
          })()}
        </Board>
      </BoardCam>
      <Label text={"أسرع اندفاعة: {أقل من 3 كم/س}"} t0={at("أڨل") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S26 — if it walked on land, your grandma would overtake it
export const S26: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("اليابسة"), at("جدتك")]} dur={dur} cy={600}>
        <Board>
          <rect x={0} y={760} width={1920} height={320} fill="#2B2620" />
          <line x1={0} x2={1920} y1={760} y2={760} stroke="#5A4E40" strokeWidth={4} />
          <GreenlandShark x={700 + t * 25} y={700} s={0.6} id="s26" still />
          {t > at("كانت") - 0.4 && <Walker x={range(t, [at("كانت") - 0.4, dur], [250, 1250])} y={760} s={1.3} old speed={0.35} opacity={prog(t, at("كانت") - 0.4, 0.2)} />}
        </Board>
      </BoardCam>
      <Label text={"جدّتك {تسبقه}"} t0={at("جدتك") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};
