import React from "react";
import { AbsoluteFill } from "remotion";
import { C, easeInOut, FONT, prog, range, rnd, Svg, useScene } from "../lib";
import { BeatCam, beatTimes, BoardCam } from "../components/beats";
import { GreenlandShark } from "../components/arctic";
import { Caption, Chip, ClaimRows, Label, Stamp, Tag } from "../components/text";
import { Rings } from "../components/viz";
import { BigEye, Board, DarkMask, Deep, DepthColors, Diver, EyeSection, T } from "../components/kit";
import { Fish } from "../components/creatures";

// ------------------------------------------------------------------ S41 — how does it find you in total darkness?
export const S41: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([at("ظلام")], dur)} frames={[{ z: 1.2, x: 1100, y: 520 }, { z: 1.5, x: 1180, y: 500 }]}>
        <Deep dim={0.75} rays={false}>
          <GreenlandShark x={760} y={600} s={1.4} id="s41" color="#1A1F22" belly="#1E2427" glint={prog(t, at("ظلام"), 0.3)} parasite={false} />
        </Deep>
      </BeatCam>
      <Label text={"في ظلام {كامل}؟"} t0={at("ظلام") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S42 — in the dark you're nearly blind; it isn't: it smells food from far away
export const S42: React.FC = () => {
  const { t, at, dur } = useScene();
  const nose = at("أنفه") - 0.1;
  if (t < nose) {
    return (
      <AbsoluteFill>
        <BeatCam bySeg beats={beatTimes([at("أعمى"), at("هو")], nose)} frames={[{ z: 1.1, x: 960, y: 540 }, { z: 1.3, x: 980, y: 540 }, { z: 1.45, x: 1000, y: 520 }]}>
          <Deep rays={false}>
            <Diver x={960} y={540} s={0.9} kick={0.5} />
            <DarkMask x={1020} y={520} r={330} id="dm42" />
          </Deep>
        </BeatCam>
        <Label text={"أنت: شبه {أعمى}"} t0={at("أعمى") - 0.2} t1={at("هو") - 0.1} pos="bottom" />
        <Label text={"هو… {لا}"} t0={at("هو") - 0.1} pos="bottom" />
      </AbsoluteFill>
    );
  }
  // scent trail from a far-away carcass drifting into the nostril
  const p = prog(t, nose, 2.2, (x) => x);
  const pts = Array.from({ length: 40 }).map((_, i) => {
    const k = i / 39;
    return [1760 - k * 900, 520 + Math.sin(k * 9 + t * 2) * 40 * (1 - k) - k * 30];
  });
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([at("ريحة"), at("بعيد")], dur)} frames={[{ z: 1.0, x: 960, y: 540 }, { z: 1.0, x: 960, y: 540 }, { z: 1.15, x: 1000, y: 520 }, { z: 1.25, x: 1200, y: 520 }]}>
        <Deep dim={0.3}>
          <GreenlandShark x={460} y={560} s={0.95} id="s42" />
          <Fish x={1780} y={540} s={1.2} color="#5A5E60" rot={170} />
          <polyline points={pts.slice(0, Math.max(2, Math.floor(p * 40))).map((q) => q.join(",")).join(" ")} fill="none" stroke={C.accent} strokeWidth={5} strokeDasharray="4 14" strokeLinecap="round" opacity={0.85} />
          {Array.from({ length: 18 }).map((_, i) => {
            const k = ((t * 0.25 + i / 18) % 1);
            const q = pts[Math.floor(k * 39)];
            return <circle key={i} cx={q[0] + (rnd(i) - 0.5) * 30} cy={q[1] + (rnd(i + 4) - 0.5) * 30} r={4 + rnd(i) * 4} fill={C.accent} opacity={0.35 * p} />;
          })}
        </Deep>
      </BeatCam>
      <Label text={"يشمّ الأكل {من بعيد}"} t0={at("ريحة") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S43 — it senses the weak electricity of moving muscles — even yours
export const S43: React.FC = () => {
  const { t, at, dur } = useScene();
  const a = [at("بالكهربا"), at("العضلات"), at("حتى"), at("تحاول")];
  const b = beatTimes(a, dur);
  const yours = at("حتى") - 0.1;
  return (
    <AbsoluteFill style={{ background: C.hudBg }}>
      <BeatCam bySeg beats={b} frames={[{ z: 1.0, x: 960, y: 540 }, { z: 1.25, x: 700, y: 560 }, { z: 1.25, x: 1100, y: 520 }, { z: 1.35, x: 1300, y: 500 }, { z: 1.5, x: 1340, y: 500 }]}>
        <Deep dim={0.5} rays={false}>
          <GreenlandShark x={520} y={600} s={1.0} id="s43" />
          {/* ampullae pores glowing on the snout */}
          {Array.from({ length: 16 }).map((_, i) => (
            <circle key={i} cx={882 + (rnd(i) - 0.3) * 70} cy={550 + (rnd(i + 9) - 0.5) * 60} r={3.5} fill={C.accent} opacity={prog(t, at("يحس"), 0.3) * (0.5 + 0.5 * Math.sin(t * 6 + i))} />
          ))}
          {t < yours ? (
            <g>
              <Fish x={1300} y={520} s={1.3} color="#7A8286" />
              <Rings x={1300} y={520} t0={at("العضلات") - 0.2} n={3} r={220} w={3} period={0.45} />
            </g>
          ) : (
            <g>
              <Diver x={1330} y={480} s={0.85} flip kick={0.15} />
              <Rings x={1330} y={480} t0={yours} n={3} r={260} w={3} period={0.5} />
            </g>
          )}
        </Deep>
      </BeatCam>
      <Label text={"يحسّ {بالكهرباء}"} t0={at("بالكهربا") - 0.1} t1={yours - 0.15} pos="bottom" />
      <Caption text="كهرباء ضعيفة من العضلات وهي تتحرك" t0={at("العضلات") - 0.1} t1={yours - 0.15} x={960} y={110} size={30} />
      <Label text={"حتى عضلاتك {أنت}"} t0={yours} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S44 — the eyes: a pale crustacean parasite hangs from the cornea for life
export const S44: React.FC = () => {
  const { t, at, dur } = useScene();
  const a = [at("عيون"), at("كائن"), at("طفيلي"), at("يعض"), at("طول")];
  const b = beatTimes(a, dur);
  const par = prog(t, at("كائن") - 0.2, 0.5);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} frames={[{ z: 1.0, x: 960, y: 520 }, { z: 1.1, x: 960, y: 540 }, { z: 1.3, x: 990, y: 640 }, { z: 1.45, x: 1000, y: 700 }, { z: 1.7, x: 980, y: 560 }, { z: 1.7, x: 1010, y: 760 }]}>
        <Deep dim={0.3} rays={false}>
          <BigEye x={960} y={520} r={170} parasite={par} />
          {t > at("يعض") && <circle cx={977} cy={537} r={40} fill="none" stroke={C.accent} strokeWidth={4} opacity={prog(t, at("يعض"), 0.15)} />}
        </Deep>
      </BeatCam>
      <Label text={"{العيون}"} t0={at("العيون") - 0.1} t1={at("كائن") - 0.2} pos="top" size={60} />
      <Label text={"كائن صغير {باهت}"} t0={at("صغير") - 0.1} t1={at("طفيلي") - 0.15} pos="bottom" />
      <Label text={"{طفيلي} قشري على العين"} t0={at("طفيلي") - 0.1} t1={at("طول") - 0.15} pos="bottom" />
      <Label text={"يبقى {طول حياته}"} t0={at("طول") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S45 — a roommate that pays no rent and never leaves
export const S45: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([at("يدفع"), at("يطلع")], dur)} frames={[{ z: 1.5, x: 1000, y: 680 }, { z: 1.6, x: 1010, y: 720 }, { z: 1.75, x: 990, y: 640 }]}>
        <Deep dim={0.3} rays={false}>
          <BigEye x={960} y={520} r={170} parasite={1} />
        </Deep>
      </BeatCam>
      <Stamp text="بلا إيجار" t0={at("إيجار") - 0.05} x={1420} y={300} />
      <Label text={"شريك سكن… {لا يغادر}"} t0={at("يطلع") - 0.2} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S46 — for years people thought this shark was blind
export const S46: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([at("الناس"), at("أعمى")], dur)} frames={[{ z: 1.1, x: 1000, y: 540 }, { z: 1.3, x: 1150, y: 520 }, { z: 1.5, x: 1260, y: 500 }]}>
        <Deep dim={0.2}>
          <GreenlandShark x={860} y={580} s={1.3} id="s46" />
          {t > at("أعمى") - 0.2 && <T x={1405} y={540} size={90} color={C.accent} opacity={prog(t, at("أعمى") - 0.2, 0.15)}>؟</T>}
        </Deep>
      </BeatCam>
      <Chip text="أعمى؟" t0={at("ظنوا") - 0.1} check={false} y={160} />
      <Label text={"ظنّوا أنه {أعمى}"} t0={at("أعمى") - 0.2} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S47 — January 2026 study: the retina is intact
export const S47: React.FC = () => {
  const { t, at, dur } = useScene();
  const ret = at("الشبكية") - 0.15;
  if (t < ret) {
    const p = prog(t, 0.1, 0.4, easeInOut);
    return (
      <AbsoluteFill>
        <BoardCam anchors={[at("نشر"), at("دراسة"), at("والمفاجأة")]} dur={ret}>
          <Board>
            <g transform={`translate(960,${560 + (1 - p) * 60}) rotate(-2)`} opacity={p}>
              <rect x={-330} y={-330} width={660} height={660} fill="#E9DFC7" />
              <T x={0} y={-230} size={40} color="#3B2F25">دراسة علمية</T>
              <T x={0} y={-170} size={30} color="#6A5A4A">عيون قرش غرينلاند</T>
              {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={-260} y={-100 + i * 46} width={i % 3 === 2 ? 340 : 520} height={14} rx={7} fill="#B9AC92" />)}
              <circle cx={190} cy={230} r={60} fill="none" stroke="#3B2F25" strokeWidth={4} />
              <circle cx={190} cy={230} r={22} fill="#3B2F25" />
            </g>
          </Board>
        </BoardCam>
        <Tag text="يناير 2026" t0={at("يناير") - 0.1} y={80} />
        <Label text={"والمفاجأة…"} t0={at("والمفاجأة") - 0.1} pos="bottom" />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("سليمة")]} dur={dur}>
        <Board>
          <EyeSection x={960} y={520} r={280} retina={prog(t, ret, 0.4)} />
          <T x={520} y={520} size={34} anchor="start" color={C.accent} opacity={prog(t, ret + 0.3, 0.2)}>الشبكية</T>
        </Board>
      </BoardCam>
      <Stamp text="سليمة" t0={at("سليمة") - 0.05} x={1420} y={300} color={C.white} />
      <Label text={"الشبكية {سليمة}"} t0={at("سليمة") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S48 — built for dim light, sensitive to blue: the last colour to reach the deep
export const S48: React.FC = () => {
  const { t, at, dur } = useScene();
  const p = prog(t, at("الأزرڨ") - 0.4, 1.4, easeInOut);
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("وحساسة"), at("آخر")]} dur={dur}>
        <Board>
          <rect x={560} y={200} width={800} height={720} rx={16} fill="#081016" />
          <DepthColors x={620} y={220} h={680} p={p} hiBlue={prog(t, at("آخر"), 0.2)} />
          <T x={1420} y={250} size={28} anchor="end" color="#AEB4B7">السطح</T>
          <T x={1420} y={900} size={28} anchor="end" color="#AEB4B7">الأعماق</T>
          <path d="M1400,280 L1400,860" stroke="#5E676C" strokeWidth={3} markerEnd="" />
          {t < at("وحساسة") && <circle cx={960} cy={560} r={120 + Math.sin(t * 2) * 6} fill="#9AB0B8" opacity={0.08} />}
        </Board>
      </BoardCam>
      <Label text={"مصمّمة {للضوء الخافت}"} t0={at("للرؤية") - 0.1} t1={at("وحساسة") - 0.15} pos="bottom" />
      <Label text={"حسّاسة {للأزرق}: آخر لون يصل"} t0={at("الأزرڨ") - 0.2} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S49 — even in sharks over 100 years old: no clear signs of degeneration
export const S49: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("مية"), at("علامات")]} dur={dur}>
        <Board>
          <EyeSection x={1150} y={540} r={230} retina={1} ok={prog(t, at("علامات"), 0.3)} />
          <text x={560} y={560} textAnchor="middle" fontFamily={FONT.latin} fontSize={130} fill={C.white} opacity={prog(t, at("مية") - 0.2, 0.2)}>100+</text>
          <T x={560} y={640} size={40} color="#AEB4B7" opacity={prog(t, at("سنة") - 0.2, 0.2)}>سنة من العمر</T>
        </Board>
      </BoardCam>
      <Label text={"لا علامات واضحة على {التلف}"} t0={at("علامات") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S50 — it smells you, senses you, sees you
export const S50: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([at("يشمك"), at("ويحس"), at("ويشوفك")], dur)} frames={[{ z: 1.0, x: 1300, y: 560 }, { z: 1.06, x: 1320, y: 560 }, { z: 1.12, x: 1340, y: 560 }, { z: 1.18, x: 1360, y: 560 }]}>
        <Deep dim={0.3}>
          <GreenlandShark x={1440} y={640} s={0.85} id="s50" glint={prog(t, at("ويشوفك"), 0.3)} />
        </Deep>
      </BeatCam>
      <ClaimRows rows={[{ text: "يشمّك", t0: at("يشمك") - 0.1 }, { text: "يحسّ بك", t0: at("ويحس") - 0.1 }, { text: "يراك", t0: at("ويشوفك") - 0.1, accent: true }]} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S51 — and you only see a few metres ahead
export const S51: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([at("متر")], dur)} frames={[{ z: 1.2, x: 960, y: 540 }, { z: 1.45, x: 1000, y: 540 }]}>
        <Deep rays={false}>
          <GreenlandShark x={1500} y={760} s={1.0} id="s51" opacity={0.6} color="#2A3034" parasite={false} />
          <Diver x={900} y={520} s={0.85} kick={0.6} />
          <DarkMask x={980} y={510} r={300} id="dm51" />
        </Deep>
      </BeatCam>
      <Label text={"وأنت: {بضعة أمتار} فقط"} t0={at("كم") - 0.2} pos="bottom" />
    </AbsoluteFill>
  );
};
