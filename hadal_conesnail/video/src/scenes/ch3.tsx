import React from "react";
import { AbsoluteFill } from "remotion";
import { C, clamp, easeInOut, FONT, prog, range, rnd, Svg, useScene } from "../lib";
import { Water } from "../components/bg";
import { Fish } from "../components/creatures";
import { Caption, CheckIcon, Label, ListBuilder, Stamp, Tag } from "../components/text";
import { IconArray } from "../components/viz";
import { Person } from "../components/icons";
import { FootageSlot } from "../components/footage";
import { BeatCam, beatTimes, ChemCloud, ConeShell, ConeSnail, Hand, Shallows } from "../components/cone";
import { Cigarette, Clapper, EmptyShelf, HospitalCross, InsulinPen, LabBench, Lungs, MedicineVial, Moon, PhoneFrame, PressIcon, PumpIcon, StillIcon, Timer } from "../components/cone2";
import { NightReef } from "./ch1";

const W0 = { z: 1, x: 960, y: 540 };
const ITEMS = ["WAIT AND SEE", "SUCK THE VENOM OUT", "FIND THE ANTIVENOM", "GET HELP — NOW"];
const ALL = [-1, -1, -1, -1];
const PREV = (n: number) => Array.from({ length: n }).map((_, i) => ({ i, t0: -1 }));

const Options: React.FC<{ active?: number; struck?: { i: number; t0: number; dim?: boolean }[]; checked?: { i: number; t0: number }; zoom?: number }> = ({ active, struck = [], checked, zoom = 1 }) => (
  <AbsoluteFill>
    <Water kind="deep" />
    <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
      <ListBuilder title="YOUR OPTIONS" items={ITEMS} appear={ALL} active={active} struck={struck} checked={checked} y={300} />
    </AbsoluteFill>
  </AbsoluteFill>
);

// S32 — how often?
export const S32: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill style={{ background: "#03090C" }}>
      <BeatCam bySeg strong beats={beatTimes([1.0, at("often")], dur, 1.4)} frames={[W0, { z: 2.4, x: 960, y: 560 }, W0]}>
        <Svg>
          {Array.from({ length: 25 }).map((_, k) => <line key={k} x1={k * 80} x2={k * 80} y1={0} y2={1080} stroke={C.hud} strokeOpacity={0.05} />)}
          {Array.from({ length: 14 }).map((_, k) => <line key={`h${k}`} y1={k * 80} y2={k * 80} x1={0} x2={1920} stroke={C.hud} strokeOpacity={0.05} />)}
          <text x={960} y={640} textAnchor="middle" fontFamily={FONT.head} fontSize={300} fill={C.accent} opacity={0.15 + 0.1 * Math.sin(t * 3)}>?</text>
        </Svg>
      </BeatCam>
      <Label text="HOW {OFTEN?}" t0={at("often")} pos="center" size={70} />
    </AbsoluteFill>
  );
};

// S33 — 141 stings, 36 deaths (1670 → 2017)
export const S33: React.FC = () => {
  const { t, at, dur } = useScene();
  const since = at("since"), n141 = at("141"), n36 = at("36");
  const beats = beatTimes([at("collecting"), since, n141, n36], dur);
  const dead = new Set(Array.from({ length: 141 }).map((_, i) => i).filter((i) => rnd(i * 7.7) < 0.255).slice(0, 36));
  const deadIdx = [...dead];
  return (
    <AbsoluteFill style={{ background: "#03090C" }}>
      <BeatCam bySeg strong beats={beats} frames={t < n141 ? [W0, { z: 1.4, x: 960, y: 520 }, W0] : [W0, W0, W0, { z: 1.0, x: 960, y: 540 }, { z: 1.15, x: 960, y: 600 }]}>
        <Svg>
          {t < n141 &&
            Array.from({ length: 18 }).map((_, k) => {
              const tk = 0.05 + k * 0.18;
              if (t < tk) return null;
              return <rect key={k} x={560 + rnd(k) * 700} y={220 + rnd(k + 4) * 380} width={260} height={330} rx={6} fill="#E2D6B8" opacity={0.85} transform={`rotate(${(rnd(k + 9) - 0.5) * 30} 860 450)`} stroke="#3B2F25" strokeWidth={2} />;
            })}
          {t >= n141 && (
            <IconArray n={141} cols={24} x={330} y={330} dx={52} dy={88} t0={n141} fill={0.9} render={(i) => {
              const k = deadIdx.indexOf(i);
              const lit = k >= 0 && t >= n36 + k * 0.025;
              return <Person x={0} y={0} s={0.55} color={lit ? C.hud : "#5E676C"} />;
            }} />
          )}
        </Svg>
      </BeatCam>
      <Caption text="1670 → 2017" t0={since} x={960} y={1000} size={30} color={C.white} />
      <Label text="141 STINGS" t0={n141} t1={n36 - 0.1} pos="top" />
      <Label text="36 {DEATHS}" t0={n36} pos="top" />
    </AbsoluteFill>
  );
};

// S34 — almost all: the geography cone
export const S34: React.FC = () => {
  const { t, at, dur } = useScene();
  const pts = at("points"), geo = at("geography");
  const beats = beatTimes([pts, geo], dur);
  const p = prog(t, pts, 1.4, easeInOut);
  return (
    <AbsoluteFill style={{ background: "#03090C" }}>
      <BeatCam bySeg strong beats={beats} frames={[W0, { z: 1.2, x: 1100, y: 540 }, { z: 1.4, x: 1350, y: 540 }]}>
        <Svg>
          {Array.from({ length: 36 }).map((_, i) => {
            const x0 = 300 + (i % 9) * 80, y0 = 320 + Math.floor(i / 9) * 110;
            const x1 = 1300 + Math.cos(i) * 40 * (1 - p), y1 = 540 + Math.sin(i * 2) * 40 * (1 - p);
            return <Person key={i} x={x0 + (x1 - x0) * p} y={y0 + (y1 - y0) * p} s={0.6} color={C.hud} opacity={1 - 0.7 * p} />;
          })}
          <g opacity={prog(t, pts + 0.6, 0.3)}>
            <rect x={1080} y={340} width={540} height={400} rx={16} fill="#0F2A30" stroke="#2E5462" strokeWidth={3} />
            <ConeShell x={1350} y={520} s={1.3} id="s34" />
            <text x={1350} y={690} textAnchor="middle" fontFamily={FONT.head} fontSize={32} letterSpacing="0.05em" fill={C.white}>GEOGRAPHY CONE</text>
          </g>
        </Svg>
      </BeatCam>
      <Label text="ALMOST ALL: {THE GEOGRAPHY CONE}" t0={geo} pos="bottom" size={48} />
    </AbsoluteFill>
  );
};

// S35 — "the cigarette snail"
export const S35: React.FC = () => {
  const { t, at, dur } = useScene();
  const nick = at("nickname"), cig = at("cigarette"), story = at("story"), sting = at("sting"), smoke = at("smoke");
  const beats = beatTimes([nick, cig, story, sting, smoke], dur);
  const sec = Math.max(0, t - sting);
  return (
    <AbsoluteFill style={{ background: "#03090C" }}>
      <BeatCam bySeg strong beats={beats} frames={[W0, { z: 1.5, x: 700, y: 520 }, W0, { z: 1.3, x: 1250, y: 440 }, { z: 1.5, x: 1250, y: 360 }, { z: 1.9, x: 1250, y: 470 }]}>
        <Svg>
          <ConeShell x={650} y={560} s={1.5} id="s35" />
          {t >= cig && <g opacity={prog(t, cig, 0.15)}><Cigarette x={1250} y={480} s={1.3} /></g>}
          {t >= sting && <Timer x={1250} y={250} s={1.2} text={`0:${String(Math.floor(sec * 4) % 60).padStart(2, "0")}`} />}
        </Svg>
      </BeatCam>
      <Label text="'THE {CIGARETTE} SNAIL'" t0={cig} pos="bottom" />
    </AbsoluteFill>
  );
};

// S36 — myth: hours, not minutes; still no antivenom
export const S36: React.FC = () => {
  const { t, at, dur } = useScene();
  const myth = at("myth"), dang = at("dangerous"), hours = at("hours"), kill = at("kill"), comf = at("comforting"), still = at("still");
  const beats = beatTimes([myth, dang, hours, kill, comf, still], dur);
  if (t >= still - 0.05) {
    return (
      <AbsoluteFill style={{ background: "#03090C" }}>
        <BeatCam bySeg beats={[still]} frames={[{ z: 1.1, x: 960, y: 520 }]}>
          <Svg>
            <rect x={560} y={300} width={800} height={420} rx={16} fill="#0F2A30" stroke="#2E5462" strokeWidth={3} />
            <text x={700} y={450} fontFamily={FONT.head} fontSize={48} fill={C.white} letterSpacing="0.05em">ANTIVENOM:</text>
            <rect x={760} y={500} width={240} height={160} rx={12} fill="none" stroke={C.white} strokeOpacity={0.5} strokeWidth={4} strokeDasharray="14 12" />
            <path d="M840,540 L920,620 M920,540 L840,620" stroke="#8A8D8A" strokeWidth={10} strokeLinecap="round" opacity={prog(t, still + 0.3, 0.15)} />
          </Svg>
        </BeatCam>
        <Label text="STILL NO {ANTIVENOM}" t0={at("antivenom")} pos="bottom" />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: "#03090C" }}>
      <BeatCam bySeg beats={beats} frames={[W0, { z: 1.4, x: 900, y: 520 }, W0, { z: 1.6, x: 1250, y: 320 }, W0, { z: 1.3, x: 900, y: 540 }]}>
        <Svg>
          <rect x={480} y={360} width={860} height={380} rx={16} fill="#0F2A30" stroke="#2E5462" strokeWidth={3} />
          <ConeShell x={680} y={560} s={1.0} id="s36" />
          <Cigarette x={1080} y={560} s={1.0} />
          <Timer x={1250} y={250} s={1.2} text={t >= hours ? "HOURS" : "0:12"} />
        </Svg>
        <Stamp text="MYTH" t0={myth} x={910} y={560} size={90} />
      </BeatCam>
      <Label text="HOURS, NOT MINUTES" t0={hours} pos="bottom" />
    </AbsoluteFill>
  );
};

// S37 — what do you actually do? (YOUR OPTIONS)
export const S37: React.FC = () => {
  const { t, at, dur } = useScene();
  const picked = at("picked"), feel = at("feel"), what = at("what");
  if (t >= what - 0.2) {
    const ap = [0, 1, 2, 3].map((i) => what - 0.2 + i * 0.15);
    return (
      <AbsoluteFill>
        <Water kind="deep" />
        <ListBuilder title="YOUR OPTIONS" items={ITEMS} appear={ap} y={300} />
      </AbsoluteFill>
    );
  }
  const beats = beatTimes([picked, feel], what);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beats} frames={[W0, { z: 1.4, x: 960, y: 560 }, { z: 2.6, x: 968, y: 636 }]}>
        <Shallows surfaceY={980} sandY={1400} shore={false} rays={false} />
        <Svg>
          <Hand x={960} y={620} s={1.25} curl={0.15} prick={0.6} itch={t >= feel ? 1 : 0} />
          {t < feel && <ConeShell x={940} y={600} s={1.0} rot={-24} id="s37" shadow={false} />}
        </Svg>
      </BeatCam>
    </AbsoluteFill>
  );
};

/** flat arm (hand at left, shoulder at right) with numbness creeping up */
const NumbArm: React.FC<{ p: number }> = ({ p }) => (
  <g>
    <defs>
      <clipPath id="armClip"><path d="M260,500 C300,440 380,430 460,440 L1500,360 C1600,350 1680,380 1700,460 C1700,560 1640,600 1540,600 L460,640 C380,650 290,600 260,560 Z" /></clipPath>
      <linearGradient id="numb" x1="0" x2="1"><stop offset="0" stopColor={C.hud} stopOpacity={0.55} /><stop offset="1" stopColor={C.hud} stopOpacity={0.25} /></linearGradient>
    </defs>
    <path d="M260,500 C300,440 380,430 460,440 L1500,360 C1600,350 1680,380 1700,460 C1700,560 1640,600 1540,600 L460,640 C380,650 290,600 260,560 Z" fill={C.skin} />
    {[0, 1, 2, 3].map((k) => <rect key={k} x={140} y={440 + k * 46} width={150} height={34} rx={17} fill={C.skin} />)}
    <g clipPath="url(#armClip)"><rect x={200} y={300} width={1560 * p} height={400} fill="url(#numb)" /></g>
    <path d="M1700,300 L1700,700" stroke={C.suit} strokeWidth={60} />
  </g>
);

// S38 — wait and see
export const S38: React.FC = () => {
  const { t, at, dur } = useScene();
  const intro = 1.2, back = dur - 1.2;
  if (t < intro) return <Options active={0} />;
  if (t >= back) return <Options struck={[{ i: 0, t0: back + 0.2 }]} zoom={1.03} />;
  const beats = beatTimes([intro, at("problem"), at("nothing"), at("serious"), at("numbness")], back);
  return (
    <AbsoluteFill style={{ background: "#071014" }}>
      <BeatCam bySeg beats={beats} frames={[W0, W0, { z: 1.6, x: 420, y: 520 }, W0, { z: 1.4, x: 1000, y: 500 }, { z: 1.2, x: 1200, y: 500 }]}>
        <Svg><NumbArm p={range(t, [at("first"), back], [0.05, 0.9])} /></Svg>
      </BeatCam>
      <Label text="FEELS LIKE {NOTHING}… AT FIRST" t0={at("nothing")} pos="bottom" />
    </AbsoluteFill>
  );
};

// S39 — suck the venom out: a movie trick
export const S39: React.FC = () => {
  const { t, at, dur } = useScene();
  const intro = 1.1, back = dur - 1.2;
  if (t < intro) return <Options active={1} struck={PREV(1)} />;
  if (t >= back) return <Options struck={[...PREV(1), { i: 1, t0: back + 0.2 }]} zoom={1.03} />;
  const beats = beatTimes([intro, at("movie"), at("doesn't")], back);
  return (
    <AbsoluteFill style={{ background: "#03090C" }}>
      <BeatCam bySeg beats={beats} frames={[W0, W0, { z: 1.6, x: 960, y: 500 }, { z: 1.2, x: 960, y: 520 }]}>
        <Svg><Clapper x={960} y={500} s={2.0} /></Svg>
      </BeatCam>
      <Label text="A {MOVIE} TRICK" t0={at("movie")} pos="bottom" />
    </AbsoluteFill>
  );
};

// S40 — find the antivenom: it doesn't exist
export const S40: React.FC = () => {
  const { t, at, dur } = useScene();
  const intro = 0.9, back = dur - 0.8;
  if (t < intro) return <Options active={2} struck={PREV(2)} />;
  if (t >= back) return <Options struck={[...PREV(2), { i: 2, t0: back + 0.1 }]} zoom={1.03} />;
  return (
    <AbsoluteFill style={{ background: "#03090C" }}>
      <BeatCam bySeg beats={beatTimes([intro, at("isn't")], back)} frames={[W0, W0, { z: 1.7, x: 960, y: 480 }]}>
        <Svg><EmptyShelf x={960} y={500} s={1.4} /></Svg>
      </BeatCam>
      <Label text="IT DOESN'T {EXIST.}" t0={at("exist")} pos="bottom" />
    </AbsoluteFill>
  );
};

// S41 — get help: press · keep still · hospital; keep breathing
export const S41: React.FC = () => {
  const { t, at, dur } = useScene();
  const intro = 1.3;
  if (t < intro) return <Options checked={{ i: 3, t0: 0.15 }} struck={PREV(3)} />;
  const press = at("press"), keep = at("keep"), hosp = at("hospital"), bec = at("because"), mus = at("muscles"), breathe = at("breathe"), someone = at("someone"), until = at("until"), clears = at("clears");
  const beats = beatTimes([intro, press, keep, hosp, bec, mus, someone, until, clears], dur);
  const lungsOn = t >= bec;
  return (
    <AbsoluteFill style={{ background: "#03090C" }}>
      <BeatCam bySeg beats={beats} frames={lungsOn ? [W0, W0, W0, W0, W0, { z: 1, x: 960, y: 520 }, { z: 1.6, x: 900, y: 520 }, W0, { z: 1.4, x: 1100, y: 520 }, { z: 1.0, x: 960, y: 540 }] : [W0, W0, { z: 1.6, x: 480, y: 500 }, { z: 1.6, x: 960, y: 500 }, { z: 1.0, x: 960, y: 520 }]}>
        <Svg>
          {!lungsOn && (
            <g>
              <g opacity={0.25 + 0.75 * prog(t, press, 0.15)}><PressIcon x={480} y={500} s={1.6} /></g>
              <g opacity={0.25 + 0.75 * prog(t, keep, 0.15)}><StillIcon x={960} y={500} s={1.4} /></g>
              <g opacity={0.25 + 0.75 * prog(t, hosp, 0.15)}><HospitalCross x={1440} y={500} s={1.6} /></g>
            </g>
          )}
          {lungsOn && (
            <g>
              <Lungs x={900} y={520} s={2.0} breathe={t >= someone ? 1 : 0.2} />
              {t >= until && Array.from({ length: 16 }).map((_, k) => {
                const ph = ((t - until) * 0.5 + k / 16) % 1;
                return <circle key={k} cx={900 + Math.cos(k) * 120 + ph * 500} cy={520 + Math.sin(k * 1.7) * 160} r={6} fill={C.hud} opacity={(1 - ph) * 0.8} />;
              })}
            </g>
          )}
        </Svg>
      </BeatCam>
      {!lungsOn && <div style={{ position: "absolute", right: 80, top: 70 }}><CheckIcon size={56} /></div>}
      <Label text="PRESS · KEEP STILL · {HOSPITAL}" t0={hosp} t1={bec - 0.1} pos="bottom" size={48} />
      <Label text="KEEP {BREATHING}" t0={breathe} pos="bottom" />
    </AbsoluteFill>
  );
};

// S42 — the honest answer (verdict on black)
export const S42: React.FC = () => {
  const { t, at, dur } = useScene();
  const beats = beatTimes([at("there's"), at("beat"), at("only"), at("wears")], dur);
  const bi = beats.filter((b) => t >= b).length - 1;
  return (
    <AbsoluteFill>
      <Water kind="black" />
      <Svg>
        {bi % 2 === 1 && <ChemCloud x={700} y={540} t0={-3} r={700} n={200} glow />}
        {bi === 2 && <Lungs x={960} y={560} s={3.2} opacity={0.18} breathe={0.3} />}
        {bi === 4 && <Lungs x={960} y={560} s={3.2} opacity={0.18} breathe={1} />}
      </Svg>
      <BeatCam bySeg beats={beats} frames={[W0, { z: 1.08, x: 960, y: 500 }, W0, { z: 1.1, x: 960, y: 580 }, W0]} push={0.03}>
        <Label text="NO WAY TO BEAT THE VENOM" t0={at("beat")} pos={{ x: 960, y: 460 }} size={60} />
        <Label text="ONLY: STAY ALIVE UNTIL IT {WEARS OFF}" t0={at("wears")} pos={{ x: 960, y: 590 }} size={52} />
      </BeatCam>
    </AbsoluteFill>
  );
};

// S43 — Don't pick it up.
export const S43: React.FC = () => {
  const { t, at, dur } = useScene();
  const dont = at("don't");
  const hy = t < dont ? range(t, [0, dont], [-260, 120], easeInOut) : range(t, [dont, dont + 0.8], [120, -320], easeInOut);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([1.6, dont], dur)} frames={[W0, { z: 1.4, x: 1180, y: 600 }, { z: 1.1, x: 1100, y: 540 }]}>
        <Shallows surfaceY={-100} sandY={820} shore={false} />
        <Svg>
          <ConeShell x={1180} y={830} s={1.5} id="s43" />
          <Hand x={1260} y={hy} s={1.1} rot={200} back curl={0.2} />
        </Svg>
      </BeatCam>
      <Label text="DON'T PICK IT UP." accent t0={dont} pos="top" />
    </AbsoluteFill>
  );
};

// S44 — tiny monster?
export const S44: React.FC = () => {
  const { at, dur } = useScene();
  const beats = beatTimes([at("decide"), at("monster"), at("surprising")], dur);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beats} frames={[{ z: 1, x: 960, y: 560 }, { z: 1.5, x: 960, y: 620 }, { z: 1.2, x: 1000, y: 560 }, { z: 1.0, x: 960, y: 540 }]}>
        <NightReef floorY={860} />
        <Svg><ConeShell x={960} y={760} s={3.2} rot={-14} id="s44" /></Svg>
      </BeatCam>
      <Stamp text="TINY MONSTER?" t0={at("monster")} x={1320} y={260} size={70} />
    </AbsoluteFill>
  );
};

/** dark night sand under a moon (fallback for the S45 footage slot) */
const NightSand: React.FC = () => {
  const { t } = useScene();
  return (
    <AbsoluteFill style={{ background: "#05080C" }}>
      <AbsoluteFill style={{ transform: `scale(${1.05 + t * 0.03})` }}>
        <Svg>
          <path d="M-20,640 C400,600 1000,660 1940,610 L1940,1100 L-20,1100 Z" fill="#1E1C16" />
          {Array.from({ length: 30 }).map((_, k) => <path key={k} d={`M${rnd(k) * 1920},${700 + rnd(k + 3) * 360} q 40,-10 80,0`} stroke="#2E2A20" strokeWidth={4} fill="none" />)}
          <Moon x={1500} y={200} s={1.2} />
        </Svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// S45 — 36 in ~350 years; only if you pick it up
export const S45: React.FC = () => {
  const { t, at, dur } = useScene();
  const foot = 0.55;
  if (t < foot) return <FootageSlot slot="S45"><NightSand /></FootageSlot>;
  const deaths = at("deaths"), cent = at("centuries"), cone = at("cone"), hide = at("hide"), fish = at("fish"), almost = at("almost"), pick = at("pick");
  const beats = beatTimes([deaths, cent, cone, hide, fish, almost, pick], dur);
  if (t < cone) {
    return (
      <AbsoluteFill style={{ background: "#03090C" }}>
        <BeatCam bySeg strong beats={beats} frames={[W0, W0, { z: 1.3, x: 960, y: 520 }]}>
          <Svg>
            <line x1={260} x2={1660} y1={540} y2={540} stroke="#5A6266" strokeWidth={4} />
            <text x={260} y={610} textAnchor="middle" fontFamily={FONT.head} fontSize={34} fill={C.white}>1670</text>
            <text x={1660} y={610} textAnchor="middle" fontFamily={FONT.head} fontSize={34} fill={C.white}>TODAY</text>
            {Array.from({ length: 36 }).map((_, k) => {
              const x = 260 + rnd(k * 3.3) * 1400;
              return <line key={k} x1={x} x2={x} y1={515} y2={565} stroke={C.hud} strokeWidth={4} opacity={prog(t, deaths + k * 0.03, 0.1)} />;
            })}
          </Svg>
        </BeatCam>
        <Label text="36 IN ~350 YEARS" t0={cent} pos="bottom" />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <BeatCam bySeg strong beats={beats} frames={[W0, W0, W0, { z: 1.4, x: 800, y: 760 }, { z: 1.8, x: 820, y: 780 }, { z: 1.2, x: 1000, y: 620 }, W0, { z: 1.5, x: 900, y: 700 }]}>
        <NightSand />
        <Svg>
          <g clipPath="url(#sandClip)"><ConeShell x={820} y={770} s={1.3} id="s45" /></g>
          <defs><clipPath id="sandClip"><rect x={0} y={0} width={1920} height={790} /></clipPath></defs>
          <path d="M600,792 C700,786 900,790 1040,788" stroke="#2E2A20" strokeWidth={8} />
          {t >= fish && <Fish x={1200 + Math.sin(t * 2) * 30} y={560} s={1.0} flip color="#6E7477" />}
        </Svg>
      </BeatCam>
      <Label text="ONLY IF YOU {PICK IT UP}" t0={pick} pos="bottom" />
    </AbsoluteFill>
  );
};

// S46 — the most useful thing?
export const S46: React.FC = () => {
  const { at, dur } = useScene();
  return (
    <AbsoluteFill style={{ background: "#02090B" }}>
      <BeatCam bySeg strong beats={beatTimes([at("might"), at("useful")], dur)} frames={[W0, { z: 1.4, x: 960, y: 540 }, { z: 1.8, x: 980, y: 540 }]}>
        <Svg><ChemCloud x={760} y={540} t0={-3} r={640} n={220} glow /></Svg>
      </BeatCam>
      <Label text="MOST {USEFUL?}" t0={at("useful")} pos="bottom" />
    </AbsoluteFill>
  );
};

// S47 — early 1980s, a researcher barely out of high school; the magician's cone
export const S47: React.FC = () => {
  const { t, at, dur } = useScene();
  const y80 = at("1980s"), young = at("young"), school = at("school"), toxin = at("toxin"), mag = at("magician's");
  const beats = beatTimes([young, school, toxin, mag], dur);
  return (
    <AbsoluteFill style={{ background: "#071014" }}>
      <BeatCam bySeg beats={beats} frames={[W0, { z: 1.5, x: 600, y: 520 }, W0, { z: 1.6, x: 860, y: 500 }, { z: 1.3, x: 1380, y: 480 }]}>
        <Svg>
          <LabBench x={760} y={640} s={1} />
          <Person x={420} y={520} s={3} color="#B9BDBE" />
          {t >= mag && (
            <g opacity={prog(t, mag, 0.15)}>
              <rect x={1160} y={300} width={440} height={340} rx={14} fill="#0F2A30" stroke="#2E5462" strokeWidth={2} />
              <g style={{ filter: "grayscale(0.7)" }}><ConeShell x={1380} y={450} s={1.0} id="s47" /></g>
              <text x={1380} y={590} textAnchor="middle" fontFamily={FONT.head} fontSize={30} letterSpacing="0.05em" fill={C.white}>MAGICIAN'S CONE</text>
            </g>
          )}
        </Svg>
      </BeatCam>
      <Tag text="EARLY 1980s" t0={y80} x={190} y={80} />
      <Label text="BARELY OUT OF HIGH SCHOOL" t0={school} pos="bottom" />
    </AbsoluteFill>
  );
};

// S48 — toxin → copy → medicine; 2004; when even morphine stops working
export const S48: React.FC = () => {
  const { t, at, dur } = useScene();
  const foot = 1.6;
  if (t < foot) return <FootageSlot slot="S48"><AbsoluteFill style={{ background: "#071014" }}><Svg><LabBench x={960} y={640} s={1.2} /></Svg></AbsoluteFill></FootageSlot>;
  const steps = [Math.max(foot, at("studied")), Math.max(foot + 0.5, at("copied")), Math.max(foot + 1.0, at("medicine"))];
  const y04 = at("2004"), sev = at("severe"), mor = at("morphine");
  const beats = beatTimes([foot, ...steps, y04, sev, mor], dur);
  return (
    <AbsoluteFill style={{ background: "#03090C" }}>
      <BeatCam bySeg beats={beats} frames={[W0, W0, { z: 1.4, x: 420, y: 520 }, { z: 1.4, x: 960, y: 520 }, { z: 1.4, x: 1480, y: 520 }, W0, { z: 1.7, x: 1480, y: 520 }, { z: 1.1, x: 1300, y: 540 }]}>
        <Svg>
          {["TOXIN", "COPY", "MEDICINE"].map((l, k) => (
            <g key={l} opacity={prog(t, steps[k], 0.15)}>
              {k === 0 && <circle cx={420} cy={500} r={70} fill={C.hud} opacity={0.35} />}
              {k === 0 && Array.from({ length: 12 }).map((_, j) => <circle key={j} cx={420 + Math.cos(j) * 40} cy={500 + Math.sin(j * 1.3) * 40} r={6} fill={C.hud} />)}
              {k === 1 && <g><circle cx={930} cy={500} r={50} fill="none" stroke={C.hud} strokeWidth={5} /><circle cx={990} cy={500} r={50} fill="none" stroke={C.accent} strokeWidth={5} /></g>}
              {k === 2 && <g><MedicineVial x={1420} y={500} s={1.1} glow={1} /><PumpIcon x={1640} y={560} s={0.8} /></g>}
              <text x={[420, 960, 1480][k]} y={680} textAnchor="middle" fontFamily={FONT.head} fontSize={36} letterSpacing="0.05em" fill={k === 2 ? C.accent : C.white}>{l}</text>
              {k < 2 && <path d={`M${[540, 1080][k]},500 L${[780, 1300][k]},500 M${[760, 1280][k]},486 L${[780, 1300][k]},500 L${[760, 1280][k]},514`} stroke={C.white} strokeWidth={5} fill="none" opacity={prog(t, steps[k + 1], 0.15)} />}
            </g>
          ))}
        </Svg>
      </BeatCam>
      <Tag text="2004" t0={y04} x={160} y={80} />
      <Label text="WHEN EVEN {MORPHINE} STOPS WORKING" t0={mor} pos="bottom" size={50} />
    </AbsoluteFill>
  );
};

// S49 — weaponized insulin → faster insulin?
export const S49: React.FC = () => {
  const { t, at, dur } = useScene();
  const res = at("researchers"), und = at("understand"), fast = at("faster");
  const beats = beatTimes([res, und, fast], dur);
  const mv = range(t, [res, und], [0, 1], easeInOut);
  return (
    <AbsoluteFill style={{ background: "#03090C" }}>
      <BeatCam bySeg strong beats={beats} frames={[{ z: 1.6, x: 600, y: 540 }, W0, { z: 1.3, x: 1150, y: 540 }, { z: 1.0, x: 960, y: 540 }]}>
        <Svg>
          <ChemCloud x={500} y={540} t0={-3} r={300} n={90} />
          <circle cx={600 + mv * 520} cy={540} r={16} fill={C.accent} />
          <InsulinPen x={1250} y={540} s={1.4} />
          {t >= fast && [0, 1, 2].map((k) => <path key={k} d={`M${1520 + k * 20},${500 + k * 40} L${1640 + k * 20},${500 + k * 40}`} stroke={C.accent} strokeWidth={6} opacity={prog(t, fast + k * 0.1, 0.15)} />)}
        </Svg>
      </BeatCam>
      <Label text="→ {FASTER} INSULIN?" t0={fast} pos="bottom" />
    </AbsoluteFill>
  );
};

// S50 — from poison… to medicine
export const S50: React.FC = () => {
  const { t, at, dur } = useScene();
  const kills = at("kills"), med = at("medicine");
  return (
    <AbsoluteFill style={{ background: "#020406" }}>
      <BeatCam bySeg beats={beatTimes([kills, at("turned"), med], dur)} frames={[W0, { z: 1.3, x: 520, y: 540 }, W0, { z: 1.3, x: 1400, y: 540 }]}>
        <Svg>
          <rect x={0} y={0} width={950} height={1080} fill="#03090C" />
          <rect x={970} y={0} width={950} height={1080} fill="#0B1A1E" />
          <circle cx={1400} cy={520} r={300} fill={C.accent} opacity={0.05} />
          <ConeSnail x={560} y={600} s={0.9} id="s50" net={0.7} />
          <MedicineVial x={1400} y={520} s={1.4} glow={1} />
          <path d="M700,560 C900,420 1100,420 1280,520" stroke={C.accent} strokeWidth={5} fill="none" pathLength={1} strokeDasharray={`${prog(t, kills, 1.6)} 1`} />
        </Svg>
      </BeatCam>
      <Label text="FROM POISON…" t0={kills} pos={{ x: 480, y: 930 }} size={48} />
      <Label text="…TO {MEDICINE}" t0={med} pos={{ x: 1440, y: 930 }} size={48} />
    </AbsoluteFill>
  );
};

// S51 — just a shell (callback to S02)
export const S51: React.FC = () => {
  const { at, dur } = useScene();
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beatTimes([2.0, at("most")], dur)} frames={[{ z: 1.0, x: 960, y: 540 }, { z: 1.5, x: 1250, y: 760 }, { z: 1.2, x: 1150, y: 700 }]}>
        <Shallows surfaceY={150} sandY={790} />
        <Svg><ConeShell x={1250} y={815} s={1.1} id="s51" /></Svg>
      </BeatCam>
      <Label text="JUST A {SHELL.}" t0={at("shell")} pos="bottom" />
    </AbsoluteFill>
  );
};

// S52 — buried just under the sand, holding a loaded harpoon
export const S52: React.FC = () => {
  const { t, at, dur } = useScene();
  const buried = at("buried"), beau = at("beautiful"), map = at("map"), still = at("still"), pat = at("patient"), loaded = at("loaded");
  const beats = beatTimes([buried, beau, map, still, pat, loaded], dur);
  const under = t >= buried;
  return (
    <AbsoluteFill>
      {!under ? (
        <BeatCam bySeg strong beats={[0]} frames={[{ z: 1.1, x: 960, y: 560 }]}>
          <Shallows surfaceY={150} sandY={790} />
        </BeatCam>
      ) : (
        <AbsoluteFill style={{ background: "#2E2A20" }}>
          <BeatCam bySeg strong beats={beats} frames={[W0, W0, { z: 1.0, x: 960, y: 540 }, { z: 1.6, x: 960, y: 600 }, { z: 2.6, x: 960, y: 590 }, { z: 1.3, x: 960, y: 600 }, { z: 1.0, x: 960, y: 560 }, { z: 2.2, x: 1060, y: 630 }]}>
            <Svg>
              <rect x={0} y={0} width={1920} height={260} fill="#123A3E" />
              <path d="M0,260 C400,240 900,280 1920,250 L1920,1080 L0,1080 Z" fill="#3A3428" />
              {Array.from({ length: 60 }).map((_, k) => <circle key={k} cx={rnd(k) * 1920} cy={300 + rnd(k + 5) * 760} r={2 + rnd(k + 9) * 4} fill="#4A4434" />)}
              <ConeShell x={960} y={600} s={1.8} id="s52" opacity={0.95} />
              <g opacity={t >= loaded ? 0.5 + 0.5 * Math.sin(t * 4) : 0.2}>
                <path d="M1000,630 L1120,615 M1104,606 L1120,615 L1104,624" stroke={C.accent} strokeWidth={5} fill="none" />
                <circle cx={1080} cy={620} r={40} fill={C.accent} opacity={0.15} />
              </g>
            </Svg>
          </BeatCam>
        </AbsoluteFill>
      )}
      <Label text="A {LOADED HARPOON}" t0={loaded} pos="bottom" />
    </AbsoluteFill>
  );
};

// S53 — take a picture; leave it there
export const S53: React.FC = () => {
  const { t, at, dur } = useScene();
  const find = at("find"), adm = at("admire"), pic = at("picture"), leave = at("leave");
  const beats = beatTimes([find, adm, pic, leave], dur);
  const flash = t >= pic && t < pic + 0.3 ? 1 - (t - pic) / 0.3 : 0;
  const hy = t < leave ? 120 : range(t, [leave, leave + 1], [120, -400], easeInOut);
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beats} frames={[W0, { z: 1.2, x: 1100, y: 640 }, { z: 1.6, x: 1180, y: 720 }, W0, { z: 1.0, x: 960, y: 540 }]}>
        <Shallows surfaceY={-100} sandY={820} shore={false} />
        <Svg>
          <ConeShell x={1180} y={830} s={1.5} id="s53" />
          {t < pic + 0.6 && <Hand x={1260} y={hy} s={1.1} rot={200} back curl={0.2} />}
          {t >= pic - 0.4 && t < leave && <PhoneFrame x={1180} y={620} s={0.9} flash={flash} />}
        </Svg>
      </BeatCam>
      <Label text="TAKE A PICTURE." t0={pic} t1={leave - 0.1} pos="top" />
      <Label text="LEAVE IT THERE." accent t0={leave} pos="top" />
    </AbsoluteFill>
  );
};

// S54 — no end screen: night shallows, the pattern, a wave, fade to black
export const S54: React.FC = () => {
  const { t, at, dur } = useScene();
  const beats = [0, 2.0, 4.0];
  const fade = range(t, [dur - 1.6, dur], [0, 1]);
  const wash = t >= 4.0 ? clamp((t - 4.0) / 1.5) : 0;
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beats} frames={[{ z: 1, x: 960, y: 540 }, { z: 3.0, x: 1000, y: 760 }, { z: 1.2, x: 1000, y: 700 }]} push={0.04}>
        <Shallows surfaceY={-100} sandY={790} shore={false} night rays={false} />
        <Svg>
          <Moon x={1600} y={180} s={1} opacity={t < 2 ? 1 : 0} />
          <ConeShell x={1000} y={790} s={1.3} id="s54" />
          {wash > 0 && <path d={`M${-200 + wash * 2600},620 C${-100 + wash * 2600},560 ${wash * 2600 - 600},600 ${wash * 2600 - 1100},640 L${wash * 2600 - 1100},1080 L${-200 + wash * 2600},1080 Z`} fill="#CFE6E0" opacity={0.08} />}
        </Svg>
      </BeatCam>
      <Label text="WHICH CREATURE NEXT?" t0={at("next")} pos={{ x: 960, y: 980 }} size={36} grow={false} />
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};
