import React from "react";
import { AbsoluteFill } from "remotion";
import { C, clamp, easeInOut, FONT, prog, range, rnd, Svg, useScene } from "../lib";
import { Water } from "../components/bg";
import { BeatCam, beatTimes, BoardCam } from "../components/beats";
import { GreenlandShark } from "../components/arctic";
import { Person, StickFigure } from "../components/icons";
import { Caption, Chip, Label, Stamp, Tag } from "../components/text";
import { IconArray } from "../components/viz";
import { FootageSlot } from "../components/footage";
import { Barrel, Board, Deep, Hook, NetMesh, OilLamp, Ship, T, Timeline } from "../components/kit";

/** tiny flat shark icon for icon arrays (~90 px) */
const MiniShark: React.FC<{ color?: string }> = ({ color = "#6E7A80" }) => (
  <path d="M44,4 C44,-6 36,-12 24,-13 C4,-15 -20,-12 -34,-6 L-44,-14 L-40,0 L-46,12 L-34,6 C-18,12 6,14 24,12 C36,10 44,10 44,4 Z M2,-13 L-6,-24 L-12,-12 Z" fill={color} />
);

// ------------------------------------------------------------------ S91 — but here's the real surprise
export const S91: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([at("المفاجأة")], dur)} frames={[{ z: 1.1, x: 960, y: 560 }, { z: 1.3, x: 1060, y: 540 }]}>
        <Deep dim={0.55}>
          <GreenlandShark x={900 + t * 12} y={600} s={1.1} id="s91" opacity={0.8} />
        </Deep>
      </BeatCam>
      <Label text={"المفاجأة {الحقيقية}"} t0={at("المفاجأة") - 0.1} pos="center" size={84} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S92 — in this whole story the danger isn't the shark. it's us.
export const S92: React.FC = () => {
  const { t, at, dur } = useScene();
  const us = at("إحنا") - 0.15;
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("الخطير"), at("مو"), us]} dur={dur}>
        <Board>
          <g opacity={1 - 0.6 * prog(t, us, 0.3)}>
            <GreenlandShark x={760} y={520} s={0.55} id="s92" />
            {t > at("مو") - 0.1 && <path d="M560,380 L960,660 M960,380 L560,660" stroke={C.accent} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={`${prog(t, at("مو") - 0.1, 0.25)} 1`} />}
          </g>
          {t > us && (
            <g opacity={prog(t, us, 0.2)}>
              <Ship x={1360} y={560} s={0.75} />
              {[0, 1, 2].map((i) => <Person key={i} x={1250 + i * 90} y={480} s={1.3} color={C.white} />)}
            </g>
          )}
        </Board>
      </BoardCam>
      <Label text={"الخطير؟"} t0={at("الخطير") - 0.1} t1={us} pos="bottom" />
      <Label text={"{نحن.}"} t0={us} pos="bottom" size={110} grow={false} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S93 — early 20th century: Nordic countries took tens of thousands a year, for liver oil
export const S93: React.FC = () => {
  const { t, at, dur } = useScene();
  const oil = at("لحمه") - 0.15;
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("دول"), at("بعشرات"), oil, at("زيت")]} dur={dur}>
        <Water kind="deep" surfaceY={430} rays sky={["#3A3E40", "#7C7A70"]} />
        <Svg>
          <Ship x={600} y={420} s={0.9} old />
          {[0, 1, 2].map((i) => <Hook key={i} x={420 + i * 180} y={620 + i * 40} s={0.8} line={200 + i * 40} />)}
          {t > at("بعشرات") - 0.2 && (
            <g transform="translate(1000,520)">
              <IconArray n={60} cols={10} x={0} y={0} dx={88} dy={66} t0={at("بعشرات") - 0.2} fill={1.8} render={() => <MiniShark color="#8E979B" />} />
            </g>
          )}
          {t > oil && (
            <g opacity={prog(t, oil, 0.25)}>
              <rect x={1000} y={460} width={860} height={420} fill="rgba(4,10,14,0.75)" />
              <Barrel x={1430} y={680} s={1.4} label="زيت الكبد" />
            </g>
          )}
        </Svg>
      </BoardCam>
      <Tag text="بداية القرن العشرين · دول الشمال" t0={at("بداية") - 0.1} y={80} />
      <Label text={"{عشرات الآلاف} كل سنة"} t0={at("بعشرات") - 0.1} t1={oil} pos="bottom" />
      <Label text={"ليس للحمه… بل {لزيت كبده}"} t0={oil + 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S94 — a shark that lived two or three centuries becomes oil to light a lamp
export const S94: React.FC = () => {
  const { t, at, dur } = useScene();
  const a = [at("يتحول"), at("مصباح")];
  return (
    <AbsoluteFill>
      <BoardCam anchors={a} dur={dur} step={0.09}>
        <Board>
          <g opacity={prog(t, 0.1, 0.2)}>
            <GreenlandShark x={1400 - t * 12} y={520} s={0.42} flip id="s94" />
            <T x={1400} y={680} size={34} color="#AEB4B7">عاش قرنين أو ثلاثة</T>
          </g>
          <path d="M1170,520 L1080,520" stroke={C.white} strokeWidth={6} opacity={prog(t, at("يتحول") - 0.2, 0.2)} markerEnd="" />
          <g opacity={prog(t, at("يتحول") - 0.1, 0.2)}><Barrel x={960} y={520} s={0.9} /></g>
          <path d="M840,520 L750,520" stroke={C.white} strokeWidth={6} opacity={prog(t, at("يولع") - 0.3, 0.2)} />
          <g opacity={prog(t, at("يولع") - 0.2, 0.2)}><OilLamp x={560} y={620} s={1.1} lit={prog(t, at("مصباح") - 0.1, 0.2)} /></g>
        </Board>
      </BoardCam>
      <Label text={"قرنان أو ثلاثة… {لإشعال مصباح}"} t0={at("يولع") - 0.2} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S95 — today almost nobody targets it; but at least 3,500 a year are caught in nets/lines set for other fish
export const S95: React.FC = () => {
  const { t, at, dur } = useScene();
  const n0 = at("ثلاثة") - 0.1;
  const net = at("شباك") - 0.2;
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("ڨاصد"), n0, net, at("أسماك")]} dur={dur} cy={540}>
        <Board>
          {t < n0 + 0.3 && (
            <g opacity={1 - prog(t, n0, 0.3)}>
              {[0, 1, 2, 3, 4].map((i) => <Hook key={i} x={420 + i * 270} y={range(t, [0, n0], [200, 560 + (i % 2) * 80])} s={0.8} line={700} />)}
              <GreenlandShark x={range(t, [0, n0], [1600, 1100])} y={760} s={0.7} flip id="s95" />
            </g>
          )}
          {t > n0 && (
            <g transform="translate(470,330)">
              <IconArray n={35} cols={7} x={0} y={0} dx={150} dy={90} t0={n0} fill={1.6} render={() => <MiniShark color={C.accent} />} />
            </g>
          )}
          {t > net && <NetMesh x={360} y={260} w={1200} h={500} p={prog(t, net, 0.8)} opacity={0.35} />}
        </Board>
      </BoardCam>
      <Chip text="صيد مقصود" t0={at("ڨاصد") - 0.1} t1={n0} check={false} cross y={160} />
      <Caption text="كل أيقونة = 100 قرش" t0={n0 + 0.4} x={960} y={790} size={26} />
      <Label text={"{3,500+} قرش كل سنة"} t0={at("مية") - 0.2} t1={at("أسماك") - 0.15} pos="bottom" />
      <Label text={"في شباك {لأسماك أخرى}"} t0={at("أسماك") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S96 — so calm when caught that fishers can hardly tell if it's alive or dead
export const S96: React.FC = () => {
  const { t, at, dur } = useScene();
  const flip = t > at("حي") - 0.1 ? (Math.floor((t - at("حي")) * 2.2) % 2 === 0 ? "حي؟" : "ميت؟") : "";
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("ينصاد"), at("الصيادين"), at("حي")]} dur={dur} cy={560}>
        <Board>
          <rect x={200} y={640} width={1520} height={40} rx={6} fill="#5A4A3A" />
          <rect x={200} y={680} width={1520} height={200} fill="#3A2E24" />
          <GreenlandShark x={960} y={600} s={0.9} rot={2} id="s96" still parasite={false} />
          <StickFigure x={1560} y={600} s={1.1} color="#AEB4B7" />
          {flip && <T x={960} y={380} size={90} color={C.accent}>{flip}</T>}
        </Board>
      </BoardCam>
      <Label text={"هادئ جداً حين {يُصطاد}"} t0={at("هادي") - 0.1} t1={at("حي") - 0.15} pos="bottom" />
      <Label text={"حيّ أم ميت؟ {يصعب معرفته}"} t0={at("حي") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S97 — NAFO example: only 15% survived after 10 hours in a trawl net
export const S97: React.FC = () => {
  const { t, at, dur } = useScene();
  const p0 = at("خمسة") - 0.1;
  const alive = [2, 9, 15];
  return (
    <AbsoluteFill>
      <BoardCam anchors={[p0, at("عايشة"), at("ساعات")]} dur={dur}>
        <Board>
          {t < p0 + 0.3 && (
            <g opacity={1 - prog(t, p0, 0.3)} transform={`translate(${range(t, [0, p0], [300, -200])},0)`}>
              <path d="M300,300 L1500,380 L1500,820 L300,880 Z" fill="rgba(185,194,198,0.06)" />
              <NetMesh x={300} y={300} w={1200} h={580} opacity={0.4} />
              {[0, 1, 2].map((i) => <GreenlandShark key={i} x={700 + i * 260} y={500 + i * 110} s={0.35} rot={i * 8 - 8} id={`s97n${i}`} still parasite={false} />)}
              <line x1={1500} y1={380} x2={1900} y2={200} stroke="#B9C2C6" strokeWidth={3} />
              <line x1={1500} y1={820} x2={1900} y2={200} stroke="#B9C2C6" strokeWidth={3} />
            </g>
          )}
          {t > p0 && (
            <g transform="translate(540,400)">
              <IconArray n={20} cols={10} x={0} y={0} dx={94} dy={150} t0={p0} fill={0.8}
                render={(i) => <g opacity={alive.includes(i) || t < at("عايشة") - 0.1 ? 1 : 0.35}><MiniShark color={alive.includes(i) && t > at("عايشة") - 0.1 ? C.accent : "#8E979B"} /></g>} />
            </g>
          )}
          {t > at("عشر", 1) - 0.1 && (
            <g transform="translate(960,780)" opacity={prog(t, at("عشر") - 0.1, 0.2)}>
              <circle cx={0} cy={0} r={60} fill="none" stroke="#8E979B" strokeWidth={6} />
              <line x1={0} y1={0} x2={0} y2={-42} stroke={C.white} strokeWidth={6} strokeLinecap="round" transform={`rotate(${(t - at("عشر")) * 200})`} />
              <line x1={0} y1={0} x2={30} y2={0} stroke={C.white} strokeWidth={6} strokeLinecap="round" />
            </g>
          )}
        </Board>
      </BoardCam>
      <Tag text="منظمة مصايد شمال غرب الأطلسي (مثال)" t0={at("منظمة") - 0.1} y={80} />
      <Label text={"{15%} فقط بقيت حيّة"} t0={at("عايشة") - 0.2} t1={at("شبكة") - 0.15} pos="top" />
      <Label text={"بعد {10 ساعات} في شبكة جرّ"} t0={at("شبكة") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S98 — females don't breed before 150: one shark dying today takes a century and a half to replace
export const S98: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("الأنثى"), at("يموت"), at("قرن")]} dur={dur}>
        <Board>
          <Timeline x1={300} x2={1620} y={680} from={2026} to={2176} ticks={[2026, 2076, 2126, 2176]} t0={at("يعني") - 0.2}
            band={{ a: 2026, b: 2176, label: "150 سنة", t0: at("قرن") - 0.2 }}
            marks={[{ year: 2026, label: "يموت اليوم", t0: at("يموت") - 0.1, hi: true, up: false }]} />
          <g opacity={prog(t, 0.1, 0.2) * (1 - prog(t, at("يعني") - 0.3, 0.3))}>
            <GreenlandShark x={960} y={420} s={0.6} id="s98" />
            <text x={960} y={300} textAnchor="middle" fontFamily={FONT.latin} fontSize={90} fill={C.accent}>150</text>
          </g>
        </Board>
      </BoardCam>
      <Label text={"الأنثى: أول صغار بعد {150 سنة}"} t0={at("الأنثى") - 0.1} t1={at("يعني") - 0.15} pos="bottom" />
      <Label text={"تعويضه يحتاج {قرناً ونصفاً}"} t0={at("يحتاج") - 0.15} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S99 — 2020 classified vulnerable; 2022 retention banned in NW Atlantic international waters
export const S99: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("انصنف"), at("ألفين", 2), at("انمنع"), at("المياه")]} dur={dur}>
        <Board>
          <Timeline x1={360} x2={1560} y={620} from={2016} to={2026} ticks={[2016, 2018, 2020, 2022, 2024, 2026]} t0={0.1}
            marks={[{ year: 2020, label: "مُعرَّض للخطر", t0: at("معرض") - 0.1, hi: true, up: true }, { year: 2022, label: "منع الاحتفاظ به", t0: at("انمنع") - 0.1, up: false }]} />
        </Board>
      </BoardCam>
      <Tag text="المياه الدولية · شمال غرب الأطلسي" t0={at("المياه") - 0.1} y={80} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S100/S101 — the law helps little when the fisher thinks he's throwing back a dead fish
export const S100: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("القانون"), at("يظن"), at("ميتة")]} dur={dur}>
        <Board>
          <rect x={200} y={640} width={1520} height={40} rx={6} fill="#5A4A3A" />
          <rect x={200} y={680} width={1520} height={200} fill="#3A2E24" />
          <GreenlandShark x={1000} y={600} s={0.8} id="s100" still parasite={false} />
          <StickFigure x={1560} y={600} s={1.1} color="#AEB4B7" point={t > at("يرمي") ? 1 : 0} />
          <g transform="translate(560,350)" opacity={prog(t, at("القانون") - 0.1, 0.2)}>
            <rect x={-90} y={-110} width={180} height={220} rx={10} fill="#E9DFC7" />
            {[0, 1, 2, 3].map((i) => <rect key={i} x={-60} y={-70 + i * 40} width={120} height={12} rx={6} fill="#B9AC92" />)}
          </g>
        </Board>
      </BoardCam>
      <Label text={"القانون {لا يفيد كثيراً}"} t0={at("القانون") - 0.1} t1={at("يظن") - 0.15} pos="bottom" />
      <Label text={"يظنّ أنه يرمي {سمكة ميتة}"} t0={at("يظن") - 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};
export const S101: React.FC = () => {
  const { t, at, dur } = useScene();
  const thrown = at("ينرمي") - 0.2;
  const fall = range(t, [thrown, thrown + 1.6], [0, 1], easeInOut);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([thrown, at("سفينة"), at("ظن")], dur)} frames={[{ z: 1.0, x: 960, y: 540 }, { z: 1.1, x: 900, y: 520 }, { z: 1.2, x: 860, y: 560 }, { z: 1.35, x: 860, y: 640 }]}>
        <Water kind="deep" surfaceY={460} rays sky={["#2A3A44", "#6F8A96"]} />
        <Svg>
          <Ship x={1200} y={430} s={1.1} />
          <GreenlandShark x={range(fall, [0, 1], [1000, 760])} y={range(fall, [0, 0.5, 1], [330, 470, 760])} s={0.6} rot={range(fall, [0, 1], [10, 70])} id="s101" still={fall < 1} />
          {fall > 0.45 && fall < 0.8 && <circle cx={860} cy={460} r={30 + (fall - 0.45) * 400} fill="none" stroke="#DDEFF5" strokeWidth={4} opacity={1 - (fall - 0.45) * 2.8} />}
        </Svg>
      </BeatCam>
      <Label text={"يسبح من {قبل الكهرباء}"} t0={at("يسبح") - 0.1} t1={thrown} pos="bottom" />
      <Label text={"يُرمى… لأن أحداً {ظنّه ميتاً}"} t0={at("ظن") - 0.15} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S102 — why don't we see it in restaurants? its fresh flesh is toxic
const Plate: React.FC<{ x: number; y: number; s?: number; children?: React.ReactNode }> = ({ x, y, s = 1, children }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={260} ry={90} fill="#D9DCDD" />
    <ellipse cx={0} cy={-6} rx={190} ry={60} fill="#EEF0F0" />
    <path d="M-330,-60 L-330,60 M-345,-60 L-345,-10 M-315,-60 L-315,-10" stroke="#9AA3A6" strokeWidth={8} strokeLinecap="round" />
    <path d="M330,-60 C350,-30 350,10 330,60" stroke="#9AA3A6" strokeWidth={10} strokeLinecap="round" fill="none" />
    {children}
  </g>
);
export const S102: React.FC = () => {
  const { t, at, dur } = useScene();
  const tox = at("سام") - 0.2;
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("المطاعم"), at("لحمه"), tox]} dur={dur}>
        <Board>
          <Plate x={960} y={600} s={1.1}>
            {t > at("لحمه") - 0.2 && <path d="M-110,-20 C-90,-50 80,-50 110,-20 C90,10 -80,14 -110,-20 Z" fill="#D9C7B8" opacity={prog(t, at("لحمه") - 0.2, 0.2)} />}
          </Plate>
          {t > tox && (
            <g transform="translate(960,330)" opacity={prog(t, tox, 0.15)}>
              <path d="M0,-90 L100,80 L-100,80 Z" fill={C.accent} />
              <rect x={-8} y={-30} width={16} height={60} rx={6} fill="#fff" />
              <circle cx={0} cy={52} r={9} fill="#fff" />
            </g>
          )}
        </Board>
      </BoardCam>
      <Label text={"لماذا لا نراه في {المطاعم}؟"} t0={at("ليش") - 0.1} t1={tox} pos="bottom" />
      <Label text={"لحمه الطازج {سامّ}"} t0={tox} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S103 — a substance protects it from cold and pressure, but turns toxic in your body
const Molecule: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = "#8EC5D6" }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {[[0, 0], [70, -40], [70, 40], [-70, -40], [-70, 40]].map(([a, b], i) => i > 0 && <line key={i} x1={0} y1={0} x2={a} y2={b} stroke={color} strokeWidth={8} />)}
    {[[0, 0, 30], [70, -40, 20], [70, 40, 20], [-70, -40, 20], [-70, 40, 20]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill={color} />)}
  </g>
);
export const S103: React.FC = () => {
  const { t, at, dur } = useScene();
  const you = at("جسمك") - 0.2;
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("تحميه"), you, at("سامة")]} dur={dur}>
        <Board>
          <g opacity={1 - 0.7 * prog(t, you, 0.3)}>
            <GreenlandShark x={700} y={540} s={0.6} id="s103" />
            <Molecule x={720} y={540} s={0.8} />
            {[["برد", 380], ["ضغط", 720]].map(([k, y], i) => (
              <g key={i} opacity={prog(t, at(i ? "والضغط" : "البرد") - 0.1, 0.2)}><T x={i ? 700 : 700} y={i ? 820 : 310} size={40} color="#8EC5D6">{k as string}</T></g>
            ))}
          </g>
          {t > you && (
            <g opacity={prog(t, you, 0.25)}>
              <Person x={1300} y={560} s={5} color="#5E676C" />
              <Molecule x={1300} y={600} s={0.7} color={prog(t, at("سامة") - 0.3, 0.4) > 0.5 ? C.accent : "#8EC5D6"} />
            </g>
          )}
        </Board>
      </BoardCam>
      <Label text={"تحميه من {البرد والضغط}"} t0={at("تحميه") - 0.1} t1={you} pos="bottom" />
      <Label text={"لكن في جسمك: {سامّة}"} t0={you + 0.1} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S104 — Iceland: buried for weeks to ferment, hung for months to dry: hákarl, smells of ammonia
const Shed: React.FC<{ x: number; y: number; s?: number; strips?: number }> = ({ x, y, s = 1, strips = 1 }) => {
  const { t } = useScene();
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M-260,-200 L0,-320 L260,-200 Z" fill="#4A3A2C" />
      <rect x={-240} y={-200} width={480} height={300} fill="none" stroke="#6A5440" strokeWidth={14} />
      {Array.from({ length: 6 }).map((_, i) => <line key={i} x1={-240 + i * 96} x2={-240 + i * 96} y1={-200} y2={100} stroke="#6A5440" strokeWidth={6} />)}
      <line x1={-230} x2={230} y1={-160} y2={-160} stroke="#3A2E22" strokeWidth={8} />
      {Array.from({ length: 7 }).map((_, i) => (
        <rect key={i} x={-200 + i * 62} y={-156} width={30} height={150 + (i % 3) * 20} rx={8} fill="#C9A77A" opacity={clamp(strips * 7 - i)} transform={`rotate(${Math.sin(t * 1.2 + i) * 3} ${-185 + i * 62} -156)`} />
      ))}
    </g>
  );
};
export const S104: React.FC = () => {
  const { t, at, dur } = useScene();
  const bury = at("يدفنون") - 0.2, hang = at("وبعدين") - 0.1, dish = at("والنتيجة") - 0.15;
  if (t < bury) {
    return (
      <AbsoluteFill>
        <FootageSlot slot="iceland"><Deep /></FootageSlot>
        <Tag text="آيسلندا" t0={at("آيسلندا") - 0.1} y={80} />
        <Label text={"وجدوا {حلاً}"} t0={at("حل") - 0.1} pos="bottom" />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <BoardCam anchors={[hang, at("شهور"), dish, at("الأمونيا")]} dur={dur}>
        <Board>
          {t < hang && (
            <g>
              <rect x={300} y={640} width={1320} height={300} fill="#3A332A" />
              <path d={`M560,640 C640,${640 - 160 * prog(t, bury, 0.6)} 1280,${640 - 160 * prog(t, bury, 0.6)} 1360,640 Z`} fill="#6A5E4E" />
              {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={620 + rnd(i) * 680} cy={640 - rnd(i + 3) * 140 * prog(t, bury, 0.6)} r={6 + rnd(i + 7) * 8} fill="#857A68" />)}
              <rect x={760} y={560} width={400} height={60} rx={20} fill="#C9A77A" opacity={1 - prog(t, bury + 0.2, 0.5)} />
              <T x={960} y={330} size={60} color={C.white}>أسابيع</T>
            </g>
          )}
          {t >= hang && t < dish && (
            <g opacity={prog(t, hang, 0.2)}>
              <Shed x={960} y={640} s={1.3} strips={prog(t, at("يعلڨونه") - 0.2, 1.0)} />
              <T x={960} y={250} size={60}>شهور</T>
            </g>
          )}
          {t >= dish && (
            <g opacity={prog(t, dish, 0.2)}>
              <Plate x={960} y={640} s={1.0}>
                {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={-120 + (i % 3) * 80} y={-50 + Math.floor(i / 3) * 30} width={60} height={34} rx={6} fill={i % 2 ? "#E6D9B8" : "#D9C9A0"} />)}
              </Plate>
              {t > at("ريحته") - 0.2 && [0, 1, 2].map((i) => (
                <path key={i} d={`M${880 + i * 80},520 C${860 + i * 80},470 ${900 + i * 80},440 ${880 + i * 80},${390 - Math.sin(t * 3 + i) * 10}`} stroke="#B9C76A" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.7 * prog(t, at("ريحته") - 0.2, 0.3)} />
              ))}
            </g>
          )}
        </Board>
      </BoardCam>
      <Label text={"يُدفن اللحم {ليتخمّر}"} t0={bury + 0.2} t1={hang} pos="bottom" />
      <Label text={"ثم يُعلَّق {ليجفّ}"} t0={at("يعلڨونه") - 0.1} t1={dish} pos="bottom" />
      <Label text={"{هاكارل}: رائحة أمونيا"} t0={at("هاكارل") - 0.15} pos="bottom" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ S105 — a national dish… tourists usually eat it only once
export const S105: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BoardCam anchors={[at("والسياح"), at("مرة")]} dur={dur}>
        <Board>
          <Plate x={760} y={640} s={0.9}>
            {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={-90 + (i % 3) * 66} y={-40 + Math.floor(i / 3) * 30} width={50} height={30} rx={6} fill="#E6D9B8" />)}
          </Plate>
          {t > at("والسياح") - 0.2 && (
            <g opacity={prog(t, at("والسياح") - 0.2, 0.2)}>
              <Person x={1360} y={560} s={4} color="#8E979B" />
              <rect x={1300} y={370} width={120} height={70} rx={10} fill="#5E676C" />
            </g>
          )}
          <text x={1360} y={300} textAnchor="middle" fontFamily={FONT.latin} fontSize={110} fill={C.accent} opacity={prog(t, at("مرة") - 0.1, 0.15)}>×1</text>
        </Board>
      </BoardCam>
      <Tag text="طبق وطني في آيسلندا" t0={at("طبڨ") - 0.1} y={80} />
      <Label text={"السيّاح: {مرة واحدة فقط}"} t0={at("مرة") - 0.2} pos="bottom" />
    </AbsoluteFill>
  );
};
