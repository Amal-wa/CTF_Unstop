import React from "react";
import { AbsoluteFill } from "remotion";
import { C, clamp, easeInOut, easeOut, FONT, prog, range, Svg, useScene } from "../lib";
import { BeatCam, beatTimes, BoardCam } from "../components/beats";
import { GreenlandShark } from "../components/arctic";
import { Person } from "../components/icons";
import { Chip, Label, Stamp, Tag } from "../components/text";
import { BarCompare } from "../components/viz";
import { BigEye, Board, Cake, Deep, DNA, Hourglass, Lens, Mushroom, T, Thermo, Timeline, TreeRings, Worker } from "../components/kit";
import { SharkSpan } from "./ch2";

const Num: React.FC<{ x: number; y: number; v: string; size?: number; color?: string; o?: number }> = ({ x, y, v, size = 120, color = C.white, o = 1 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONT.latin} fontSize={size} fill={color} opacity={o}>{v}</text>
);

// ------------------------------------------------------------------ S52 — the strangest thing about it: its age
export const S52: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("لأغرب"), at("عمره")]} dur={dur}>
        <Board>
          <Hourglass x={960} y={500} s={1.1} p={clamp(t / dur)} />
        </Board>
      </BoardCam>
      <Label text={"أغرب شيء فيه…"} t0={at("لأغرب") - 0.1} t1={at("عمره") - 0.1} pos="bottom" />
      <Label text={"{عمره.}"} t0={at("عمره") - 0.05} pos="bottom" size={96} grow={false} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S53 — no hard bones with rings like tree trunks: age was a mystery
export const S53: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("حلڨات"), at("جذوع"), at("لغز")]} dur={dur}>
        <Board>
          <g opacity={prog(t, at("حلڨات") - 0.3, 0.3)}>
            <TreeRings x={1360} y={500} r={210} p={prog(t, at("حلڨات") - 0.2, 1.2)} />
            <T x={1360} y={790} size={38}>جذع شجرة: حلقات</T>
          </g>
          <g opacity={prog(t, 0.1, 0.3)}>
            <GreenlandShark x={560} y={500} s={0.6} id="s53" color="#122428" belly="#16302F" parasite={false} still />
            <T x={560} y={790} size={38}>قرش: بلا عظام قاسية</T>
          </g>
          {t > at("لغز") && <T x={560} y={420} size={160} color={C.accent} opacity={prog(t, at("لغز"), 0.15)}>؟</T>}
        </Board>
      </BoardCam>
      <Label text={"عمرها كان {لغزاً}"} t0={at("لغز") - 0.15} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S54 — 2016, Julius Nielsen (Denmark): the eye lens; its core forms before birth and never changes
export const S54: React.FC = () => {
  const { t, at, dur } = useScene();
  const lens = at("عدسة") - 0.15;
  if (t < lens) {
    return (
      <AbsoluteFill>
        <BoardCam anchors={[at("فريڨ"), at("يوليوس"), at("حل")]} dur={lens}>
          <Board>
            {[0, 1, 2, 3].map((i) => (
              <g key={i} opacity={prog(t, at("فريڨ") - 0.2 + i * 0.15, 0.15)}>
                <Person x={720 + i * 160} y={560} s={2.2} color={i === 1 ? C.accent : "#8E979B"} />
              </g>
            ))}
            <T x={960} y={760} size={44} opacity={prog(t, at("يوليوس") - 0.2, 0.2)}>يوليوس نيلسن</T>
            <T x={960} y={820} size={30} color="#AEB4B7" cap opacity={prog(t, at("الدنماركي") - 0.2, 0.2)}>عالم دنماركي</T>
          </Board>
        </BoardCam>
        <Tag text="2016" t0={at("سنة") - 0.1} y={80} />
        <Label text={"حلّ {ذكي}"} t0={at("حل") - 0.1} pos="bottom" />
      </AbsoluteFill>
    );
  }
  const a = [at("ڨلب"), at("الولادة"), at("يتغير")];
  const b = beatTimes(a, dur);
  const zoomEye = 1 - prog(t, lens, 0.8, easeInOut);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={b} subZ={1.05} frames={[{ z: 1.0, x: 960, y: 520 }, { z: 1.0, x: 960, y: 520 }, { z: 1.15, x: 960, y: 520 }, { z: 1.25, x: 960, y: 520 }, { z: 1.35, x: 960, y: 520 }]}>
        <Board>
          <g opacity={zoomEye}><BigEye x={960} y={520} r={170} parasite={0} /></g>
          <g opacity={1 - zoomEye}>
            <Lens x={960} y={520} r={260} core={prog(t, at("ڨلب") - 0.1, 0.3)} layers={prog(t, lens + 0.3, 0.8)} />
          </g>
          {t > at("يتغير") && (
            <g transform="translate(1290,320)" opacity={prog(t, at("يتغير") - 0.1, 0.2)}>
              <rect x={-40} y={-10} width={80} height={64} rx={10} fill={C.white} />
              <path d="M-24,-10 L-24,-34 C-24,-60 24,-60 24,-34 L24,-10" stroke={C.white} strokeWidth={10} fill="none" />
            </g>
          )}
        </Board>
      </BeatCam>
      <Label text={"الحل: {عدسة العين}"} t0={lens} t1={at("ڨلب") - 0.15} pos="bottom" />
      <Label text={"قلبها يتكوّن {قبل الولادة}"} t0={at("ڨلب") - 0.1} t1={at("يتغير") - 0.2} pos="bottom" />
      <Label text={"ولا {يتغيّر} بعدها أبداً"} t0={at("يتغير") - 0.15} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S55 — they measured its age with radiocarbon
export const S55: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("بالكربون")]} dur={dur}>
        <Board>
          <Lens x={960} y={520} r={260} core={1} layers={1} scan={clamp((t * 0.8) % 1)} />
          <text x={960} y={540} textAnchor="middle" fontFamily={FONT.latin} fontSize={70} fill={C.white} opacity={prog(t, at("بالكربون"), 0.2)}>¹⁴C</text>
        </Board>
      </BoardCam>
      <Label text={"{الكربون المشع}"} t0={at("بالكربون") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S56 — to check: the nuclear tests of the 1950s and 60s
export const S56: React.FC = () => {
  const { t, at, dur } = useScene();
  const X = (y: number) => 300 + ((y - 1940) / 50) * 1320;
  const tests = [1952, 1955, 1958, 1961, 1962];
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("غريب"), at("التجارب"), at("الخمسينات")]} dur={dur}>
        <Board>
          <Timeline x1={300} x2={1620} y={800} from={1940} to={1990} ticks={[1940, 1950, 1960, 1970, 1980, 1990]} t0={0.2} />
          {tests.map((y, i) => <Mushroom key={i} x={X(y)} y={770} s={0.55} p={prog(t, at("التجارب") + i * 0.25, 0.4)} />)}
          {t > at("الخمسينات") && <rect x={X(1950)} y={240} width={(X(1970) - X(1950)) * prog(t, at("الخمسينات"), 0.6)} height={500} fill="rgba(195,20,31,0.10)" stroke={C.accent} strokeWidth={2} strokeDasharray="10 8" />}
        </Board>
      </BoardCam>
      <Label text={"شيء غريب…"} t0={at("غريب") - 0.1} t1={at("التجارب") - 0.15} pos="bottom" />
      <Label text={"التجارب {النووية}"} t0={at("التجارب") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S57 — the tests left a carbon trace in the oceans; sharks born after carry it in their eyes
export const S57: React.FC = () => {
  const { t, at, dur } = useScene();
  const X = (y: number) => 300 + ((y - 1940) / 80) * 1320;
  const Y = (v: number) => 720 - v * 420;
  const curve = (y: number) => (y < 1955 ? 0.05 : y < 1966 ? 0.05 + 0.95 * Math.pow((y - 1955) / 11, 1.6) : 0.05 + 0.95 * Math.exp(-(y - 1966) / 18));
  const p = prog(t, at("أثر") - 0.4, 1.6, easeInOut);
  const pts: string[] = [];
  for (let y = 1940; y <= 1940 + 80 * p; y += 1) pts.push(`${X(y)},${Y(curve(y))}`);
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("أثر"), at("والقروش"), at("عيونها")]} dur={dur}>
        <Board>
          <line x1={300} x2={1620} y1={720} y2={720} stroke="#5A6266" strokeWidth={3} />
          {[1940, 1960, 1980, 2000, 2020].map((y) => <text key={y} x={X(y)} y={770} textAnchor="middle" fontFamily={FONT.latin} fontSize={26} fill="#AEB4B7">{y}</text>)}
          <T x={300} y={260} size={30} anchor="end" color="#AEB4B7">كربون في المحيط</T>
          <polyline points={pts.join(" ")} fill="none" stroke={C.accent} strokeWidth={6} />
          {/* sharks born before (no trace) vs after (trace in the eye) */}
          {t > at("والقروش") - 0.2 && [1945, 1975, 1995].map((y, i) => (
            <g key={y} opacity={prog(t, at("والقروش") - 0.2 + i * 0.25, 0.2)}>
              <GreenlandShark x={X(y)} y={880} s={0.18} id={`s57_${i}`} parasite={false} glint={y > 1960 ? 1 : 0} />
              {y > 1960 && t > at("عيونها") - 0.2 && <circle cx={X(y) + 62} cy={866} r={22} fill="none" stroke={C.accent} strokeWidth={4} />}
            </g>
          ))}
        </Board>
      </BoardCam>
      <Label text={"أثر من الكربون في {المحيطات}"} t0={at("المحيطات") - 0.2} t1={at("والقروش") - 0.15} pos="top" />
      <Label text={"المولودة بعدها: الأثر في {عيونها}"} t0={at("انولدت") - 0.1} pos="top" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S58 — result: the biggest (5 m) is about 390 years old
export const S58: React.FC = () => {
  const { t, at, dur } = useScene();
  const n = Math.round(390 * prog(t, at("عمره") - 0.1, 1.6, easeOut));
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("أكبر"), at("خمسة"), at("عمره")]} dur={dur}>
        <Board>
          <g opacity={prog(t, at("أكبر") - 0.3, 0.3)}>
            <SharkSpan x1={460} x2={1460} y={360} id="s58" />
            <T x={960} y={540} size={40} color="#AEB4B7">طوله 5 أمتار</T>
          </g>
          {t > at("عمره") - 0.1 && <Num x={960} y={740} v={`≈ ${n}`} size={150} color={C.accent} />}
        </Board>
      </BoardCam>
      <Label text={"عمره: {≈ 390 سنة}"} t0={at("وتسعين") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S59 — but the error margin is large: about 272–512 years
export const S59: React.FC = () => {
  const { t, at, dur } = useScene();
  const X = (v: number) => 300 + (v / 600) * 1320;
  const p = prog(t, at("بين") - 0.1, 1.2, easeInOut);
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("بين"), at("وخمس")]} dur={dur}>
        <Board>
          <line x1={X(0)} x2={X(600)} y1={600} y2={600} stroke="#C8CCCE" strokeWidth={4} />
          {[0, 100, 200, 300, 400, 500, 600].map((v) => <text key={v} x={X(v)} y={660} textAnchor="middle" fontFamily={FONT.latin} fontSize={26} fill="#AEB4B7">{v}</text>)}
          <rect x={X(390) - (X(390) - X(272)) * p} y={540} width={(X(512) - X(272)) * p} height={120} rx={12} fill="rgba(195,20,31,0.25)" stroke={C.accent} strokeWidth={3} />
          <circle cx={X(390)} cy={600} r={18} fill={C.white} />
          <Num x={X(390)} y={500} v="390" size={60} />
          {p > 0.6 && <Num x={X(272)} y={760} v="272" size={52} color={C.accent} o={prog(t, at("ميتين"), 0.2)} />}
          {p > 0.6 && <Num x={X(512)} y={760} v="512" size={52} color={C.accent} o={prog(t, at("وخمس"), 0.2)} />}
          <T x={X(600) + 20} y={610} size={28} anchor="end" color="#AEB4B7">سنة</T>
        </Board>
      </BoardCam>
      <Label text={"هامش الخطأ {كبير}"} t0={at("هامش") - 0.1} pos="top" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S60 — beware headlines saying 512 years: that's the highest possible number, not the result
export const S60: React.FC = () => {
  const { t, at, dur } = useScene();
  const p = prog(t, at("العناوين") - 0.3, 0.4, easeInOut);
  const strike = prog(t, at("أعلى") - 0.1, 0.3);
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("العناوين"), at("أعلى"), at("النتيجة")]} dur={dur}>
        <Board>
          <g transform={`translate(960,${520 + (1 - p) * 60}) rotate(-2)`} opacity={p}>
            <rect x={-520} y={-220} width={1040} height={440} fill="#E9DFC7" />
            <rect x={-520} y={-220} width={1040} height={60} fill="#3B2F25" />
            <T x={0} y={-30} size={76} color="#1E1814">قرش عمره 512 سنة!</T>
            {Array.from({ length: 3 }).map((_, i) => <rect key={i} x={-440} y={40 + i * 44} width={i === 2 ? 520 : 880} height={14} rx={7} fill="#B9AC92" />)}
            <line x1={-420} x2={-420 + 840 * strike} y1={-52} y2={-52} stroke={C.accent} strokeWidth={12} />
          </g>
        </Board>
      </BoardCam>
      <Label text={"انتبه من {العناوين}"} t0={at("انتبه") - 0.1} t1={at("أعلى") - 0.15} pos="bottom" />
      <Stamp text="أعلى رقم ممكن" t0={at("أعلى") - 0.05} x={1380} y={250} size={50} />
      <Label text={"مو {النتيجة}"} t0={at("النتيجة") - 0.3} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S61 — even the lowest number: born while the Ottomans ruled most of the Arab world
export const S61: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("أڨل"), at("انولد"), at("والدولة"), at("العربي")]} dur={dur} step={0.07}>
        <Board>
          <Timeline x1={300} x2={1620} y={700} from={1500} to={2026} ticks={[1500, 1600, 1700, 1800, 1900, 2026]} t0={0.2}
            band={{ a: 1517, b: 1918, label: "الدولة العثمانية", t0: at("والدولة") - 0.1 }}
            marks={[{ year: 1744, label: "وُلد (أقل تقدير)", t0: at("انولد") - 0.1, hi: true }, { year: 2016, label: "الدراسة", t0: at("أڨل") }]} />
          <T x={960} y={330} size={40} color="#AEB4B7" opacity={prog(t, at("أڨل") - 0.2, 0.2)}>أقل رقم: 272 سنة</T>
          {t < at("انولد") && (() => {
            const X = (y: number) => 300 + ((y - 1500) / 526) * 1320;
            const q = prog(t, 0.3, at("انولد") - 0.4, easeInOut);
            const yr = Math.round(2016 - 272 * q);
            const mx = X(2016) - (X(2016) - X(1744)) * q;
            return (
              <g>
                <line x1={X(2016)} x2={mx} y1={640} y2={640} stroke={C.accent} strokeWidth={5} strokeDasharray="12 10" />
                <circle cx={mx} cy={640} r={12} fill={C.accent} />
                <text x={mx} y={600} textAnchor="middle" fontFamily={FONT.latin} fontSize={40} fill={C.white}>{yr}</text>
              </g>
            );
          })()}
          {t > at("انولد") - 0.1 && (() => {
            const X = (y: number) => 300 + ((y - 1500) / 526) * 1320;
            const q = prog(t, at("انولد") - 0.1, dur - at("انولد"), (x) => x);
            const sx = X(1744) + (X(2016) - X(1744)) * q;
            return (
              <g>
                <line x1={X(1744)} x2={sx} y1={500} y2={500} stroke={C.accent} strokeWidth={6} strokeLinecap="round" />
                <GreenlandShark x={sx + 40} y={490} s={0.2} id="s61" parasite={false} />
              </g>
            );
          })()}
        </Board>
      </BoardCam>
      <Label text={"وُلد في زمن {العثمانيين}"} t0={at("العثمانية") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S62 — grows < 1 cm a year; females can't breed before ~150
export const S62: React.FC = () => {
  const { t, at, dur } = useScene();
  const fem = at("والأنثى") - 0.15;
  if (t < fem) {
    return (
      <AbsoluteFill>
        <BoardCam anchors={[at("ببطء"), at("سانتي")]} dur={fem}>
          <Board>
            <rect x={460} y={480} width={1000} height={120} rx={14} fill="#1E262B" />
            {Array.from({ length: 11 }).map((_, i) => <line key={i} x1={460 + i * 100} x2={460 + i * 100} y1={480} y2={i % 5 === 0 ? 540 : 515} stroke="#8E979B" strokeWidth={3} />)}
            <rect x={460} y={560} width={80 * prog(t, at("سانتي") - 0.3, 1.5)} height={30} rx={6} fill={C.accent} />
            <T x={960} y={700} size={40} color="#AEB4B7">سنة واحدة من النمو</T>
          </Board>
        </BoardCam>
        <Label text={"ينمو {أقل من 1 سم} في السنة"} t0={at("سانتي") - 0.2} pos="bottom" />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("صغار"), at("مية")]} dur={dur}>
        <Board>
          <Timeline x1={300} x2={1620} y={700} from={0} to={400} ticks={[0, 100, 200, 300, 400]} t0={fem}
            band={{ a: 0, b: 150, label: "لا صغار", t0: at("صغار") - 0.2, color: "rgba(140,145,150,0.18)" }}
            marks={[{ year: 150, label: "أول صغار", t0: at("مية") - 0.1, hi: true }]} />
          <T x={1620} y={790} size={28} anchor="end" color="#AEB4B7">سنة من العمر</T>
        </Board>
      </BoardCam>
      <Label text={"أول صغار عند {~150 سنة}"} t0={at("مية") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S63 — imagine being a teenager for a century and a half
export const S63: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("مراهڨ"), at("قرن")]} dur={dur}>
        <Board>
          <Cake x={960} y={640} s={1.1} n={40} />
          <Num x={960} y={380} v="150" size={140} color={C.accent} o={prog(t, at("قرن") - 0.2, 0.2)} />
        </Board>
      </BoardCam>
      <Label text={"مراهق لمدة {قرن ونصف}"} t0={at("مراهڨ") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S64 — so how does an animal live that long?
export const S64: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([at("يعيش")], dur)} frames={[{ z: 1.1, x: 900, y: 560 }, { z: 1.3, x: 1060, y: 540 }]}>
        <Deep dim={0.3}>
          <GreenlandShark x={860 + t * 10} y={600} s={1.2} id="s64" />
          {t > at("يعيش") && <T x={1460} y={460} size={180} color={C.accent} opacity={prog(t, at("يعيش"), 0.15)}>؟</T>}
        </Deep>
      </BeatCam>
      <Label text={"كيف {يعيش} كل هذا؟"} t0={at("كيف") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S65 — cold slows everything; but cold alone isn't enough
export const S65: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("يبطئ"), at("بس"), at("يكفي")]} dur={dur}>
        <Board>
          <Thermo x={660} y={600} level={0.15} />
          {Array.from({ length: 6 }).map((_, i) => {
            const a = (i / 6) * Math.PI * 2 + t * 0.2;
            return <line key={i} x1={1200} y1={500} x2={1200 + Math.cos(a) * 110} y2={500 + Math.sin(a) * 110} stroke="#CFE6EE" strokeWidth={10} strokeLinecap="round" />;
          })}
          <circle cx={1200} cy={500} r={22} fill="#CFE6EE" />
        </Board>
      </BoardCam>
      <Label text={"البرد {يبطّئ} كل شيء"} t0={at("يبطئ") - 0.1} t1={at("بس") - 0.15} pos="bottom" />
      <Chip text="البرد وحده يكفي؟" t0={at("لحاله") - 0.2} check={false} cross y={160} />
      <Label text={"لكنه وحده {لا يكفي}"} t0={at("يكفي") - 0.3} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S66 — May 2026, University of Tokyo: full genome, ~6 billion letters, nearly double yours
export const S66: React.FC = () => {
  const { t, at, dur } = useScene();
  const cmp = at("يعني") - 0.15;
  if (t < cmp) {
    return (
      <AbsoluteFill>
        <BoardCam anchors={[at("خريطته"), at("ستة")]} dur={cmp}>
          <Board>
            <g transform="rotate(90 960 520)"><DNA x={960} y={520} h={1300} p={prog(t, at("ڨرا") - 0.2, 2.5)} /></g>
            {t > at("ستة") - 0.2 && (
              <g opacity={prog(t, at("ستة") - 0.2, 0.2)}>
                <rect x={560} y={760} width={800} height={150} rx={14} fill="rgba(6,20,28,0.85)" />
                <Num x={960} y={866} v="≈ 6,000,000,000" size={74} />
              </g>
            )}
          </Board>
        </BoardCam>
        <Tag text="مايو 2026 · جامعة طوكيو" t0={at("مايو") - 0.1} y={80} />
        <Label text={"الخريطة الوراثية {كاملة}"} t0={at("الوراثية") - 0.1} t1={at("ستة") - 0.15} pos="top" />
        <Label text={"≈ {6 مليارات} حرف"} t0={at("مليارات") - 0.1} pos="top" />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("الضعف"), at("خلاياك")]} dur={dur}>
        <Board>
          <BarCompare x={560} y={780} w={800} h={500} max={6.5} barW={190}
            bars={[{ label: "قرش غرينلاند", value: 6, t0: cmp, hi: true, valueLabel: "≈ 6" }, { label: "أنت", value: 3.1, t0: cmp + 0.2, valueLabel: "≈ 3" }]} />
          <T x={960} y={200} size={30} color="#AEB4B7">مليار حرف</T>
        </Board>
      </BoardCam>
      <Label text={"قريب {الضعف} من خلاياك"} t0={at("الضعف") - 0.15} pos="top" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S67 — extra copies of DNA-repair and anti-cancer genes: an extra maintenance crew, no holidays
export const S67: React.FC = () => {
  const { t, at, dur } = useScene();
  const crew = at("فريڨ") - 0.2;
  const glow = t > at("نسخ") ? [4, 5, 11, 12, 19, 20] : [];
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("جينات"), at("السرطان"), crew, at("إجازة")]} dur={dur}>
        <Board>
          <g transform="rotate(90 960 500)"><DNA x={960} y={500} h={1300} glow={glow} /></g>
          {t > crew && [0, 1, 2, 3, 4].map((i) => <Worker key={i} x={520 + i * 220} y={760} s={1.6} t0={crew + i * 0.15} />)}
          {t > at("السرطان") - 0.1 && t < crew && (
            <g opacity={prog(t, at("السرطان") - 0.1, 0.2)}>
              <circle cx={960} cy={780} r={60} fill="none" stroke={C.white} strokeWidth={6} />
              <path d="M915,780 L1005,780 M960,735 L960,825" stroke={C.white} strokeWidth={8} transform="rotate(45 960 780)" />
            </g>
          )}
        </Board>
      </BoardCam>
      <Label text={"نسخ إضافية: جينات {إصلاح}"} t0={at("جينات") - 0.1} t1={at("وتقاوم") - 0.15} pos="top" />
      <Label text={"وتقاوم {السرطان}"} t0={at("وتقاوم") - 0.1} t1={crew - 0.15} pos="top" />
      <Label text={"فريق صيانة {بلا إجازة}"} t0={crew} pos="top" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S68 — evidence, not proof yet: a body built to last centuries
export const S68: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([at("إثبات"), at("هالجسم"), at("قرون")], dur)} frames={[{ z: 1.0, x: 960, y: 580 }, { z: 1.1, x: 1000, y: 580 }, { z: 1.2, x: 1060, y: 560 }, { z: 1.35, x: 1140, y: 560 }]}>
        <Deep dim={0.2}>
          <GreenlandShark x={960} y={620} s={1.25} id="s68" />
        </Deep>
      </BeatCam>
      <Chip text="أدلة" t0={at("أدلة") - 0.1} y={150} />
      <Chip text="إثبات؟ ليس بعد" t0={at("إثبات") - 0.1} check={false} cross y={250} />
      <Label text={"جسم مبني ليصمد {قروناً}"} t0={at("مبني") - 0.15} pos="bottom" />
    </AbsoluteFill>
  );
};
