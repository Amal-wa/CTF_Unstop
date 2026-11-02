import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { C, clamp, easeInOut, FONT, makeCtx, prog, range, rnd, SceneContext, SCENES, Svg, useScene } from "../lib";
import { Grain, Water } from "../components/bg";
import { Fish } from "../components/creatures";
import { Label, Tag } from "../components/text";
import { IconArray, Meter, Rings } from "../components/viz";
import { HUDBrackets } from "../components/hud";
import { PaperFrame } from "../components/icons";
import { BeatCam, beatIndex, beatTimes, ChemCloud, ConeShell, ConeSnail, FishSchool, Hand, HarpoonTooth, Shallows } from "../components/cone";
import { Bullet, FishBones, InkArm, InkIslands, NerveDiagram, OldBook, StandingYou, VGauge } from "../components/cone2";
import { NightReef, S05 } from "./ch1";

const W0 = { z: 1, x: 960, y: 540 };
const INK = C.ink;
const inkLabel = { color: INK, shadow: false } as const;

/** simple insulin-like molecule: two bead chains joined by bridges */
const Molecule: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = "#9AA0A3" }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={`a${i}`} cx={-150 + i * 50} cy={-40 + Math.sin(i) * 10} r={18} fill={color} />)}
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <circle key={`b${i}`} cx={-175 + i * 50} cy={50 + Math.cos(i) * 10} r={18} fill={color} opacity={0.8} />)}
    {[-100, 0, 100].map((bx) => <path key={bx} d={`M${bx},-22 L${bx - 10},34`} stroke={color} strokeWidth={6} />)}
  </g>
);

// S10 — A snail is one of the slowest animals
export const S10: React.FC = () => {
  const { t, at, dur } = useScene();
  const chart = at("snail");
  const slow = at("slowest");
  if (t < chart) {
    return (
      <AbsoluteFill>
        <BeatCam bySeg beats={[0, 1.2]} frames={[W0, { z: 2.0, x: 560, y: 740 }]}>
          <NightReef floorY={800} />
          <Svg><ConeSnail x={540 + t * 4} y={760} s={0.9} id="s10" /></Svg>
        </BeatCam>
      </AbsoluteFill>
    );
  }
  const p = prog(t, chart, 1.0, easeInOut);
  return (
    <AbsoluteFill>
      <Water kind="deep" />
      <BeatCam bySeg beats={beatTimes([chart, slow], dur)} frames={[W0, W0, { z: 1.4, x: 700, y: 420 }]}>
        <Svg>
          <ConeShell x={300} y={340} s={0.45} id="s10b" />
          <text x={460} y={300} fontFamily={FONT.head} fontSize={34} fill={C.white} letterSpacing="0.05em">SNAIL</text>
          <rect x={460} y={320} width={Math.max(6, 14 * p)} height={44} rx={6} fill={C.accent} />
          <Fish x={300} y={560} s={1.2} color="#9AA3A6" />
          <text x={460} y={520} fontFamily={FONT.head} fontSize={34} fill={C.white} letterSpacing="0.05em" opacity={p}>FISH</text>
          <rect x={460} y={540} width={Math.max(6, 1100 * p)} height={44} rx={6} fill="#5E676C" />
        </Svg>
      </BeatCam>
      <Label text="ONE OF THE {SLOWEST} ANIMALS" t0={slow} pos="bottom" />
    </AbsoluteFill>
  );
};

// S11 — Fast, nervous fish dart away
export const S11: React.FC = () => {
  const { t, at, dur } = useScene();
  const fast = at("fast"), ner = at("nervous"), dart = at("dart");
  const beats = beatTimes([fast, ner, dart], dur);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beats} frames={[W0, { z: 1.6, x: 1250, y: 420 }, { z: 1, x: 960, y: 540 }, { z: 2.2, x: 620, y: 740 }]}>
        <NightReef floorY={800} />
        <Svg>
          <ConeSnail x={620 + t * 2} y={760} s={0.85} id="s11" />
          <FishSchool x={1250} y={400} n={6} dart={t >= fast ? 1 : 0} t0={fast} flip spread={0.9} />
          <FishSchool x={1500} y={300} n={5} dart={t >= dart ? 1 : 0} t0={dart} spread={0.8} />
        </Svg>
      </BeatCam>
      <Label text="FAST, NERVOUS FISH" t0={ner} pos="top" />
    </AbsoluteFill>
  );
};

// S12 — crawls vs swims
export const S12: React.FC = () => {
  const { t, at, dur } = useScene();
  const cr = at("crawls"), sw = at("swims");
  return (
    <AbsoluteFill style={{ background: "#020608" }}>
      <BeatCam bySeg strong beats={beatTimes([cr, sw], dur)} frames={[W0, { z: 1.4, x: 480, y: 560 }, W0]}>
        <Svg>
          <rect x={0} y={0} width={950} height={1080} fill="#0A1A20" />
          <rect x={970} y={0} width={950} height={1080} fill="#0A1A20" />
          <ConeSnail x={470} y={600} s={1.1} id="s12" />
          <Fish x={1450 + Math.sin(t * 3) * 40} y={560} s={2.2} color="#9AA3A6" />
          {t >= sw && <text x={960} y={620} textAnchor="middle" fontFamily={FONT.head} fontSize={240} fill={C.accent} opacity={prog(t, sw, 0.12)}>?</text>}
        </Svg>
      </BeatCam>
      <Label text="CRAWLS {vs} SWIMS" t0={sw} pos="bottom" />
    </AbsoluteFill>
  );
};

/** x-ray cutaway of the shell with a row of teeth inside */
const XRayShell: React.FC<{ x: number; y: number; s: number; glowTooth?: number }> = ({ x, y, s, glowTooth = -1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-150,0 C-136,-22 -112,-36 -78,-42 L134,-9 C148,-5 150,4 136,9 L-78,44 C-112,38 -136,24 -150,0 Z" fill="#0B2328" stroke={C.hud} strokeWidth={2.5} opacity={0.95} />
    <path d="M-120,0 C-60,-8 40,-6 120,0" stroke={C.hud} strokeOpacity={0.35} strokeWidth={1.5} fill="none" strokeDasharray="6 6" />
    {Array.from({ length: 9 }).map((_, i) => (
      <g key={i} transform={`translate(${-80 + i * 18},${8 + (i % 2) * 6}) rotate(-8)`}>
        <path d="M-7,0 L7,0 M3,-2 L7,0 L3,2" stroke={i === glowTooth ? C.accent : C.hud} strokeWidth={1.6} fill="none" />
      </g>
    ))}
  </g>
);

// S13 — It cheats: hollow harpoon teeth
export const S13: React.FC = () => {
  const { t, at, dur } = useScene();
  const ins = at("inside"), tiny = at("tiny"), hol = at("hollow"), harp = at("harpoon"), barb = at("barb");
  const beats = beatTimes([ins, tiny, hol, harp, barb], dur);
  const i = beatIndex(beats, t);
  const diag = t >= hol;
  return (
    <AbsoluteFill>
      {t < ins ? (
        <BeatCam bySeg strong beats={[0]} frames={[{ z: 1.5, x: 600, y: 720 }]}>
          <NightReef floorY={800} />
          <Svg><ConeSnail x={600} y={760} s={0.9} id="s13" /></Svg>
        </BeatCam>
      ) : (
        <AbsoluteFill style={{ background: C.hudBg }}>
          <BeatCam bySeg strong beats={beats} frames={[W0, W0, { z: 2.6, x: 900, y: 560 }, W0, { z: 1.4, x: 1180, y: 540 }, { z: 2.6, x: 1550, y: 540 }]}>
            <Svg>
              {Array.from({ length: 25 }).map((_, k) => <line key={k} x1={k * 80} x2={k * 80} y1={0} y2={1080} stroke={C.hud} strokeOpacity={0.06} />)}
              {!diag && <XRayShell x={960} y={540} s={4.2} glowTooth={i >= 2 ? 4 : -1} />}
              {diag && <HarpoonTooth x={960} y={540} s={1} draw={prog(t, hol, 0.9)} glow={t >= harp ? 1 : 0} />}
            </Svg>
          </BeatCam>
        </AbsoluteFill>
      )}
      <Label text="IT CHEATS." accent t0={at("cheats")} t1={ins - 0.1} pos="bottom" />
      <Label text="HOLLOW HARPOON TEETH" t0={hol} pos="bottom" />
    </AbsoluteFill>
  );
};

// S14 — loads the harpoon, aims, builds pressure
export const S14: React.FC = () => {
  const { t, at, dur } = useScene();
  const loads = at("loads"), long = at("long"), aims = at("aims"), pres = at("pressure"), builds = at("builds");
  const beats = beatTimes([loads, long, aims, builds], dur);
  const ext = range(t, [loads, aims], [0.15, 0.85], easeInOut);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beats} frames={[W0, { z: 2.4, x: 700, y: 560 }, W0, { z: 1.8, x: 980, y: 520 }, { z: 1.2, x: 900, y: 520 }]}>
        <NightReef floorY={800} />
        <Svg>
          <ConeSnail x={480} y={740} s={1.1} id="s14" harpoon={t >= loads ? ext : 0} target={[640, -120]} loaded={t >= loads ? prog(t, loads, 0.4) : 0} />
          <Fish x={1280 - range(t, [0, 2], [200, 0])} y={560 + Math.sin(t * 2) * 10} s={1.6} flip color="#9AA3A6" />
          {t >= aims && <path d="M820,600 L1180,560" stroke={C.accent} strokeWidth={3} strokeDasharray="10 12" opacity={0.6} />}
          {t >= builds && <Meter x={560} y={150} w={800} t0={builds} d={dur - builds} to={100} unit="" prefix="" />}
        </Svg>
      </BeatCam>
      <Label text="LOADED" accent t0={loads} t1={pres - 0.1} pos="top" />
      <Label text="PRESSURE BUILDING" t0={pres} pos="bottom" />
    </AbsoluteFill>
  );
};

// S15 — Then it fires: < 1/10,000 s, acceleration ≈ a bullet
export const S15: React.FC = () => {
  const { t, at, dur } = useScene();
  const fires = at("fires"), inn = at("in"), filmed = at("filmed"), whole = at("whole"), ten = at("ten"), acc = at("acceleration"), bul = at("bullet");
  const beats = beatTimes([fires, inn, filmed, whole, ten, acc, bul], dur);
  const strike = t >= fires ? clamp((t - fires) / 0.08) : 0;
  const slow = t >= inn && t < whole;
  const slowP = slow ? ((t - inn) % 2.5) / 2.5 : strike;
  const flash = t >= fires && t < fires + 0.15 ? 1 - (t - fires) / 0.15 : 0;
  return (
    <AbsoluteFill>
      {t < whole ? (
        <AbsoluteFill style={{ filter: slow ? "saturate(0.3) contrast(1.15)" : undefined }}>
          <BeatCam bySeg strong beats={beats} frames={[{ z: 1.6, x: 900, y: 600 }, { z: 1, x: 960, y: 540 }, { z: 2.4, x: 1050, y: 560 }, { z: 1.3, x: 960, y: 560 }, { z: 2.8, x: 1180, y: 560 }]}>
            <NightReef floorY={800} />
            <Svg>
              <ConeSnail x={480} y={740} s={1.1} id="s15" harpoon={0.85 + 0.15 * (slow ? slowP : strike)} target={[700, -110]} loaded={1} />
              <Fish x={1180} y={560} s={1.6} flip color="#9AA3A6" />
              {flash > 0 && <circle cx={1150} cy={560} r={120} fill={C.accent} opacity={0.5 * flash} />}
            </Svg>
          </BeatCam>
          {slow && <div style={{ position: "absolute", left: 60, top: 50, fontFamily: FONT.cap, fontWeight: 600, fontSize: 28, color: C.hud, letterSpacing: "0.1em" }}>{`HIGH-SPEED CAMERA · FRAME ${String(Math.floor(slowP * 40)).padStart(3, "0")}`}</div>}
          {slow && <Grain opacity={0.08} />}
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ background: "#03090C" }}>
          <BeatCam bySeg strong beats={beats} frames={[W0, W0, W0, W0, W0, { z: 1.3, x: 760, y: 520 }, W0, { z: 1.5, x: 1100, y: 640 }]}>
            <Svg>
              <rect x={360} y={420} width={1200} height={40} rx={20} fill="#1B252B" />
              <rect x={360} y={420} width={Math.max(8, 8 * prog(t, whole, 0.6))} height={40} rx={20} fill={C.accent} />
              <text x={960} y={380} textAnchor="middle" fontFamily={FONT.head} fontSize={56} fill={C.white} letterSpacing="0.04em" opacity={prog(t, whole, 0.2)}>{"< 0.0001 s"}</text>
              <text x={1560} y={510} textAnchor="end" fontFamily={FONT.cap} fontWeight={600} fontSize={24} fill="#9AA0A3">1 SECOND</text>
              {t >= acc && (
                <g opacity={prog(t, acc, 0.15)}>
                  <g transform="translate(560,680) rotate(-8)"><path d="M-140,0 L120,0 M100,-8 L120,0 L100,8" stroke={C.accent} strokeWidth={6} fill="none" /></g>
                  <text x={760} y={680} fontFamily={FONT.head} fontSize={70} fill={C.white}>≈</text>
                  <Bullet x={1100} y={660} s={1.3} />
                </g>
              )}
            </Svg>
          </BeatCam>
        </AbsoluteFill>
      )}
      <Label text="< 1/10,000 OF A SECOND" t0={ten} t1={acc - 0.1} pos="bottom" />
      <Label text="ACCELERATION ≈ A {BULLET}" t0={bul} pos="bottom" />
    </AbsoluteFill>
  );
};

// S16 — the fish is already hit
export const S16: React.FC = () => {
  const { t, at, dur } = useScene();
  const tm = at("time"), hit = at("hit"), ven = at("venom");
  const beats = beatTimes([tm, hit, ven], dur);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beats} frames={[W0, { z: 2.3, x: 1180, y: 560 }, W0, { z: 2.0, x: 1150, y: 560 }]}>
        <NightReef floorY={800} />
        <Svg>
          <ConeSnail x={480} y={740} s={1.1} id="s16" harpoon={1} target={[700, -110]} loaded={1} />
          <g transform={`rotate(${-20 + Math.sin(t * 0.5) * 2} 1180 560)`}><Fish x={1180} y={560} s={1.6} flip color="#9AA3A6" /></g>
          <path d="M1080,560 L1180,560" stroke={C.accent} strokeWidth={4} />
          {t >= ven && <circle cx={1190} cy={560} r={30 + 40 * prog(t, ven, 1.2)} fill={C.accent} opacity={0.25} />}
        </Svg>
      </BeatCam>
      <Label text="ALREADY {HIT}" t0={hit} pos="bottom" />
    </AbsoluteFill>
  );
};

// S17 — the geography cone (specimen card)
export const S17: React.FC = () => {
  const { t, at, dur } = useScene();
  const fur = at("further"), geo = at("geography"), map = at("map");
  const beats = beatTimes([fur, geo, map], dur);
  return (
    <AbsoluteFill>
      {t < fur ? (
        <BeatCam bySeg beats={[0]} frames={[{ z: 1.3, x: 700, y: 700 }]}>
          <NightReef floorY={800} />
          <Svg><ConeSnail x={500 + t * 30} y={760} s={0.9} id="s17a" /></Svg>
        </BeatCam>
      ) : (
        <AbsoluteFill style={{ background: "#03090C" }}>
          <BeatCam bySeg beats={beats} frames={[W0, W0, { z: 1.15, x: 960, y: 520 }, { z: 2.6, x: 1000, y: 520 }]}>
            <Svg>
              <rect x={460} y={220} width={1000} height={640} rx={16} fill="#0F2A30" stroke="#2E5462" strokeWidth={3} opacity={prog(t, fur, 0.15)} />
              <ConeShell x={960} y={520} s={2.6} id="s17" glow={t >= map ? 0.5 + 0.5 * Math.sin(t * 5) : 0} />
              <text x={960} y={800} textAnchor="middle" fontFamily={FONT.head} fontSize={40} letterSpacing="0.06em" fill={C.white} opacity={prog(t, geo, 0.15)}>GEOGRAPHY CONE</text>
            </Svg>
          </BeatCam>
        </AbsoluteFill>
      )}
      <Label text="THE {GEOGRAPHY CONE}" t0={geo} pos="top" />
    </AbsoluteFill>
  );
};

// S18 — a mouth like a net, creeping toward resting fish
export const S18: React.FC = () => {
  const { t, at, dur } = useScene();
  const opens = at("opens"), net = at("net"), creeps = at("creeps"), group = at("group");
  const beats = beatTimes([opens, net, creeps, group], dur);
  const open = range(t, [opens, opens + 1.5], [0, 1], easeInOut);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beats} frames={[W0, { z: 1.6, x: 700, y: 640 }, { z: 2.2, x: 820, y: 620 }, W0, { z: 1.8, x: 1350, y: 560 }]}>
        <NightReef floorY={800} />
        <Svg>
          <ConeSnail x={480 + range(t, [creeps, dur], [0, 90])} y={740} s={1.1} id="s18" net={open} />
          <FishSchool x={1350} y={580} n={6} s={0.85} spread={0.7} />
        </Svg>
      </BeatCam>
      <Label text="A MOUTH LIKE A {NET}" t0={net} pos="bottom" />
    </AbsoluteFill>
  );
};

// S19 — a chemical cloud: the nirvana cabal
export const S19: React.FC = () => {
  const { t, at, dur } = useScene();
  const cloud = at("cloud"), sci = at("scientists"), nir = at("nirvana");
  const beats = beatTimes([at("releases"), cloud, sci, nir], dur);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beats} frames={[W0, { z: 1.7, x: 900, y: 640 }, { z: 1.3, x: 1150, y: 580 }, W0, { z: 2.0, x: 1200, y: 590 }]}>
        <NightReef floorY={800} />
        <Svg>
          <ConeSnail x={560} y={740} s={1.1} id="s19" net={1} />
          <FishSchool x={1350} y={580} n={6} s={0.85} spread={0.7} />
          <ChemCloud x={760} y={640} t0={at("releases")} r={520} />
        </Svg>
      </BeatCam>
      <Label text="A CHEMICAL {CLOUD}" t0={cloud} t1={nir - 0.1} pos="bottom" />
      <Label text="THE 'NIRVANA CABAL'" t0={nir} pos="bottom" />
    </AbsoluteFill>
  );
};

// S20 — 2015: insulin in the cloud, ≈ fish insulin
export const S20: React.FC = () => {
  const { t, at, dur } = useScene();
  const res = at("researchers"), cl = at("cloud"), ins = at("insulin"), horm = at("hormone"), but = at("but"), match = at("match");
  const beats = beatTimes([res, cl, ins, horm, but, match], dur);
  const card = t >= but;
  return (
    <AbsoluteFill>
      {!card ? (
        <AbsoluteFill style={{ background: "#02090B" }}>
          <BeatCam bySeg strong beats={beats} frames={[W0, { z: 1.4, x: 960, y: 540 }, { z: 2.4, x: 1010, y: 500 }, { z: 1.2, x: 960, y: 540 }, { z: 1.8, x: 960, y: 560 }]}>
            <Svg>
              <ChemCloud x={760} y={540} t0={-3} r={700} n={240} />
              {t >= ins && <circle cx={1010} cy={500} r={14} fill={C.accent} />}
              <HUDBrackets x={970} y={460} w={80} h={80} t0={ins} tag="INSULIN" />
              {t >= horm && <g opacity={prog(t, horm, 0.2)}><Molecule x={960} y={800} s={1.1} color={C.accent} /></g>}
            </Svg>
          </BeatCam>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ background: "#03090C" }}>
          <BeatCam bySeg strong beats={beats} frames={[W0, W0, W0, W0, W0, W0, { z: 1.25, x: 960, y: 520 }]}>
            <Svg>
              {[[560, "FISH INSULIN", "#9AA0A3"], [1360, "SNAIL VENOM INSULIN", C.accent]].map(([x, l, col]) => (
                <g key={l as string} opacity={prog(t, but, 0.15)}>
                  <rect x={(x as number) - 300} y={320} width={600} height={420} rx={16} fill="#0F2A30" stroke="#2E5462" strokeWidth={2} />
                  <Molecule x={x as number} y={500} s={1} color={col as string} />
                  <text x={x as number} y={690} textAnchor="middle" fontFamily={FONT.head} fontSize={32} fill={C.white} letterSpacing="0.05em">{l as string}</text>
                </g>
              ))}
              <text x={960} y={560} textAnchor="middle" fontFamily={FONT.head} fontSize={90} fill={C.white} opacity={prog(t, match, 0.15)}>≈</text>
            </Svg>
          </BeatCam>
        </AbsoluteFill>
      )}
      <Tag text="2015" t0={at("2015")} x={160} y={80} />
      <Label text="INSULIN." accent t0={ins} t1={but - 0.1} pos="bottom" />
      <Label text="≈ FISH INSULIN" t0={match} pos="bottom" />
    </AbsoluteFill>
  );
};

// S21 — blood sugar drops; they stop escaping
export const S21: React.FC = () => {
  const { t, at, dur } = useScene();
  const sugar = at("sugar"), weak = at("weak"), slug = at("sluggish"), conf = at("confused"), stop = at("stop");
  const beats = beatTimes([at("blood"), weak, slug, conf, stop], dur);
  const lvl = 1 - 0.9 * prog(t, sugar, 2.2, easeInOut);
  const tilt = 30 * prog(t, weak, 3);
  return (
    <AbsoluteFill>
      <BeatCam bySeg strong beats={beats} frames={[W0, { z: 1.7, x: 1400, y: 500 }, { z: 2.0, x: 900, y: 540 }, W0, { z: 1.5, x: 880, y: 600 }, { z: 1.1, x: 960, y: 560 }]}>
        <NightReef floorY={800} />
        <Svg>
          <g transform={`rotate(${tilt} ${880} ${540 + tilt * 3})`}><Fish x={880 + Math.sin(t * (2 - prog(t, weak, 3) * 1.6)) * 30} y={540 + tilt * 3} s={2.0} color="#9AA3A6" /></g>
          <VGauge x={1400} y={480} s={1.1} level={lvl} label="BLOOD SUGAR" />
        </Svg>
      </BeatCam>
      <Label text="BLOOD SUGAR ↓" t0={sugar} t1={stop - 0.1} pos="top" />
      <Label text="THEY STOP {ESCAPING}" t0={at("escape")} pos="bottom" />
    </AbsoluteFill>
  );
};

// S22 — imagine your blood sugar crashing
export const S22: React.FC = () => {
  const { t, at, dur } = useScene();
  const blood = at("blood"), crash = at("crashes"), arms = at("arms"), feels = at("that's");
  const beats = beatTimes([blood, crash, arms, feels], dur);
  const lvl = 1 - 0.92 * prog(t, crash, 1.4, easeInOut);
  if (t >= feels) {
    return (
      <AbsoluteFill>
        <BeatCam bySeg beats={[feels]} frames={[{ z: 1.3, x: 900, y: 560 }]}>
          <NightReef floorY={800} />
          <Svg><g transform="rotate(30 880 630)"><Fish x={880} y={630} s={2.0} color="#9AA3A6" /></g></Svg>
        </BeatCam>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: "#071014" }}>
      <BeatCam bySeg beats={beats} frames={[W0, { z: 1.6, x: 1300, y: 480 }, { z: 1.3, x: 960, y: 560 }, { z: 2.0, x: 800, y: 560 }]}>
        <Svg>
          <path d="M360,880 L360,180 L1560,180 L1560,880 Z M360,880 L1560,880" stroke="#3A464C" strokeWidth={6} fill="#0B171C" />
          <rect x={1400} y={420} width={140} height={460} fill="none" stroke="#3A464C" strokeWidth={5} />
          <StandingYou x={800} y={620} s={1.0} heavy={prog(t, crash, 2.2)} />
          <VGauge x={1150} y={460} s={1.1} level={lvl} label="BLOOD SUGAR" />
        </Svg>
      </BeatCam>
      <Label text="YOUR {ARMS} WON'T LIFT" t0={arms} pos="bottom" />
    </AbsoluteFill>
  );
};

// S23 — the net closes; then the harpoon; hours later the bones
export const S23: React.FC = () => {
  const { t, at, dur } = useScene();
  const closes = at("closes"), inside = at("inside"), fire = at("fire"), hours = at("hours"), bones = at("bones");
  const beats = beatTimes([closes, inside, fire, hours, bones], dur);
  const shut = range(t, [closes, closes + 1.2], [1, 0.15], easeInOut);
  const flash = t >= fire && t < fire + 0.25 ? 1 - (t - fire) / 0.25 : 0;
  if (t >= hours) {
    return (
      <AbsoluteFill>
        <BeatCam bySeg beats={[hours, bones]} frames={[{ z: 1.2, x: 700, y: 640 }, { z: 1.9, x: 800, y: 620 }]}>
          <NightReef floorY={800} />
          <Svg>
            <ConeSnail x={560} y={740} s={1.1} id="s23b" />
            {t >= bones && [0, 1, 2].map((k) => <FishBones key={k} x={880 + k * 90 + (t - bones) * 40} y={640 - k * 50 - (t - bones) * 30} s={0.8} opacity={prog(t, bones + k * 0.2, 0.3)} />)}
          </Svg>
        </BeatCam>
        <Tag text="HOURS LATER" t0={hours} />
        <Label text="HOURS LATER: BONES" t0={bones} pos="bottom" />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beats} frames={[W0, { z: 1.7, x: 900, y: 620 }, { z: 2.2, x: 940, y: 600 }, W0]}>
        <NightReef floorY={800} />
        <Svg>
          <ConeSnail x={560} y={740} s={1.1} id="s23" net={shut} />
          {shut > 0.6 && <FishSchool x={1100} y={640} n={4} s={0.7} spread={0.4} opacity={shut} />}
          {flash > 0 && <circle cx={760} cy={640} r={90} fill={C.accent} opacity={0.6 * flash} />}
        </Svg>
      </BeatCam>
      <Label text="TRAPPED. THEN {STUNG.}" t0={inside} pos="bottom" />
    </AbsoluteFill>
  );
};

// S24 — chemistry = a trap
export const S24: React.FC = () => {
  const { at, dur } = useScene();
  const beats = beatTimes([at("claws"), at("speed"), at("chemistry")], dur);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beats} frames={[{ z: 2.0, x: 640, y: 720 }, W0, { z: 1.5, x: 700, y: 700 }, { z: 1.05, x: 960, y: 560 }]} push={0.03}>
        <NightReef floorY={800} />
        <Svg><ConeSnail x={640} y={760} s={1.0} id="s24" /></Svg>
      </BeatCam>
      <Label text="CHEMISTRY = {A TRAP}" t0={at("chemistry")} pos="bottom" />
    </AbsoluteFill>
  );
};

// S25 — what about a human hand?
export const S25: React.FC = () => {
  const { t, at, dur } = useScene();
  const what = at("what"), hum = at("human");
  const beats = beatTimes([what, hum], dur);
  const ext = range(t, [what, dur], [0.05, 0.35]);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beats} frames={[W0, { z: 2.4, x: 1060, y: 560 }, { z: 1.4, x: 980, y: 580 }]}>
        <Shallows surfaceY={980} sandY={1400} shore={false} rays={false} />
        <Svg>
          <Hand x={960} y={640} s={1.25} curl={0.15} />
          <g transform="rotate(-24 940 600)">
            <ConeSnail x={940} y={600} s={0.9} id="s25" harpoon={ext} target={[420, 140]} loaded={t >= what ? 1 : 0} />
          </g>
        </Svg>
      </BeatCam>
      <Label text="WHAT ABOUT A {HUMAN HAND?}" t0={hum} pos="bottom" />
    </AbsoluteFill>
  );
};

// S26 — ~200 compounds; nerves switched off
export const S26: React.FC = () => {
  const { t, at, dur } = useScene();
  const n200 = at("200"), many = at("many"), sw = at("switching"), brain = at("brain"), mus = at("muscles");
  const beats = beatTimes([n200, many, at("nerves"), sw, brain, mus], dur);
  const nerve = t >= many;
  return (
    <AbsoluteFill style={{ background: "#03090C" }}>
      <BeatCam bySeg beats={beats} frames={nerve ? [W0, W0, W0, { z: 1.2, x: 960, y: 540 }, W0, { z: 2.0, x: 420, y: 540 }, { z: 2.0, x: 1500, y: 540 }] : [W0, { z: 1.3, x: 960, y: 520 }]}>
        <Svg>
          {!nerve && (
            <IconArray n={200} cols={20} x={480} y={250} dx={50} dy={50} t0={0.2} fill={Math.max(0.6, n200 - 0.2)} render={(k) => <circle r={9 + rnd(k) * 5} fill={C.hud} opacity={0.4 + 0.5 * rnd(k + 9)} />} />
          )}
          {nerve && <NerveDiagram x={960} y={540} cuts={t >= sw ? prog(t, sw, 0.9) : 0} t0={sw} />}
        </Svg>
      </BeatCam>
      <Label text="~200 COMPOUNDS" t0={n200} t1={many - 0.1} pos="bottom" />
      <Label text="NERVES → {SWITCHED OFF}" t0={sw} pos="bottom" />
    </AbsoluteFill>
  );
};

// S27 — Remember that itch? (memory replay, then back ~350 years)
export const S27: React.FC = () => {
  const { t, at } = useScene();
  const back = at("let's");
  if (t < back) {
    const s5 = SCENES.find((s) => s.id === "S05")!;
    const ctx = makeCtx(s5);
    const off = Math.round(Math.max(0, ctx.at("itch") - 0.4) * 30);
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ filter: "grayscale(0.85) sepia(0.25) contrast(1.05) brightness(0.9)" }}>
          <SceneContext.Provider value={ctx}>
            <Sequence from={-off} layout="none"><S05 /></Sequence>
          </SceneContext.Provider>
        </AbsoluteFill>
        <Grain opacity={0.18} />
        <Label text="REMEMBER?" t0={at("remember")} pos="top" />
      </AbsoluteFill>
    );
  }
  const yr = Math.round(range(t, [back, back + 1.6], [2026, 1670], easeInOut));
  return (
    <PaperFrame>
      <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center", fontFamily: FONT.old, fontWeight: 700, fontSize: 200, color: INK }}>{yr < 1700 ? `~${yr}` : yr}</div>
      <Label text="~350 YEARS AGO" t0={at("350")} pos="bottom" {...inkLabel} />
    </PaperFrame>
  );
};

// S28 — ~1670, Banda Islands: the net, the shell
export const S28: React.FC = () => {
  const { t, at, dur } = useScene();
  const banda = at("banda"), indo = at("indonesia"), woman = at("woman"), picked = at("picked"), held = at("held");
  const beats = beatTimes([banda, indo, woman, picked, held], dur);
  const scene2 = t >= woman;
  return (
    <PaperFrame>
      <BeatCam bySeg strong beats={beats} frames={scene2 ? [W0, W0, W0, W0, { z: 1.8, x: 1200, y: 560 }, { z: 2.4, x: 1250, y: 540 }] : [W0, { z: 1.6, x: 860, y: 540 }, { z: 1, x: 960, y: 540 }]}>
        <Svg>
          {!scene2 && <InkIslands x={960} y={560} s={1.2} draw={prog(t, 0.2, 1.6)} />}
          {scene2 && (
            <g>
              <rect x={0} y={520} width={1920} height={240} fill="#B9A57E" opacity={0.75} />
              <path d="M0,520 L1920,520" stroke={INK} strokeWidth={4} />
              {Array.from({ length: 10 }).map((_, k) => <path key={k} d={`M${120 + k * 180},${600 + (k % 3) * 40} q 30,-12 60,0 t 60,0`} stroke={INK} strokeWidth={3} fill="none" opacity={0.6} />)}
              <path d="M0,760 C400,700 900,720 1920,690" stroke={INK} strokeWidth={4} fill="none" />
              <g transform={`translate(${range(t, [woman, dur], [0, 160])},0)`}>
                {Array.from({ length: 8 }).map((_, k) => <path key={k} d={`M${300 + k * 60},560 C${320 + k * 60},640 ${300 + k * 60},700 ${280 + k * 60},760`} stroke={INK} strokeWidth={2.5} fill="none" opacity={0.7} />)}
                {Array.from({ length: 5 }).map((_, k) => <path key={`h${k}`} d={`M290,${580 + k * 40} C450,${600 + k * 40} 600,${590 + k * 40} 760,${570 + k * 40}`} stroke={INK} strokeWidth={2.5} fill="none" opacity={0.7} />)}
              </g>
              {t >= picked && (
                <g opacity={prog(t, picked, 0.2)} transform={`translate(0,${range(t, [picked, picked + 1.2], [80, 0], easeInOut)})`}>
                  <path d="M1080,760 C1100,640 1140,600 1180,580 L1300,560 C1330,560 1340,590 1310,600 L1240,620 L1360,600 C1390,600 1390,630 1360,640 L1220,660 C1200,700 1190,740 1200,760" stroke={INK} strokeWidth={5} fill="#E2D6B8" />
                  <path d="M1200,560 L1310,548 L1300,575 Z" fill="none" stroke={INK} strokeWidth={4} />
                </g>
              )}
            </g>
          )}
        </Svg>
      </BeatCam>
      <Tag text="~1670" t0={at("1670")} x={160} y={80} light />
      {!scene2 && <Label text="BANDA ISLANDS" t0={banda} pos="bottom" {...inkLabel} />}
    </PaperFrame>
  );
};

// S29 — an itch that spread (no death imagery)
export const S29: React.FC = () => {
  const { t, at, dur } = useScene();
  const itch = at("itch"), crept = at("crept"), thr = at("through"), died = at("died") - 0.3;
  const beats = beatTimes([itch, crept, thr, died], dur);
  const creep = t < crept ? 0.04 * prog(t, itch, 0.6) : range(t, [crept, thr], [0.05, 1]);
  const body = prog(t, thr, 1.2);
  const fade = prog(t, died, 0.9);
  return (
    <PaperFrame>
      <BeatCam bySeg strong beats={beats} frames={[W0, { z: 2.2, x: 520, y: 640 }, { z: 1.3, x: 860, y: 520 }, { z: 1, x: 960, y: 520 }, { z: 1.1, x: 960, y: 540 }]}>
        <Svg><InkArm x={960} y={560} s={1} creep={creep} body={body} fade={fade} /></Svg>
      </BeatCam>
      <Label text="AN ITCH…" t0={itch} t1={crept - 0.1} pos="bottom" {...inkLabel} />
      <Label text="…THAT SPREAD" t0={crept} t1={died} pos="bottom" {...inkLabel} />
    </PaperFrame>
  );
};

// S30 — Rumphius, 1705: the first recorded death
export const S30: React.FC = () => {
  const { t, at, dur } = useScene();
  const nat = at("naturalist"), book = at("book"), y1705 = at("1705"), first = at("first");
  const beats = beatTimes([nat, book, y1705, first], dur);
  return (
    <PaperFrame>
      <BeatCam bySeg strong beats={beats} frames={[W0, W0, { z: 1.35, x: 960, y: 520 }, W0, { z: 1.8, x: 1100, y: 420 }]}>
        <Svg><OldBook x={960} y={540} s={1.1} open={t >= nat ? 1 : 0} t0={nat} /></Svg>
      </BeatCam>
      <Tag text="1705" t0={y1705} x={160} y={80} light />
      <Label text="RUMPHIUS · 1705" t0={y1705} t1={first - 0.1} pos="bottom" {...inkLabel} />
      <Label text="FIRST RECORDED DEATH" t0={first} pos="bottom" {...inkLabel} />
    </PaperFrame>
  );
};

// S31 — That's how it begins (back to the modern palm)
export const S31: React.FC = () => {
  const { t, at, dur } = useScene();
  const beg = at("that's", 2);
  const pulse = t >= beg ? Math.max(0, 1 - Math.abs(t - beg - 0.4) * 2) : 0;
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([beg], dur)} frames={[{ z: 1, x: 960, y: 560 }, { z: 2.8, x: 968, y: 636 }]}>
        <Shallows surfaceY={980} sandY={1400} shore={false} rays={false} />
        <Svg>
          <Hand x={960} y={620} s={1.25} prick={0.35 + 0.65 * pulse} />
          <Rings x={968} y={636} t0={beg + 0.2} n={1} r={60} once />
        </Svg>
      </BeatCam>
      <Label text="THAT'S HOW IT {BEGINS.}" t0={at("begins")} pos="bottom" />
    </AbsoluteFill>
  );
};
