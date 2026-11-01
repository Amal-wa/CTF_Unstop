import React from "react";
import { AbsoluteFill } from "remotion";
import { C, easeInOut, FONT, prog, range, rnd, Svg, useScene } from "../lib";
import { Camera, Grain, Water } from "../components/bg";
import { BullShark, GreatWhite } from "../components/creatures";
import { CheckIcon, Label, Stamp, Tag } from "../components/text";
import { Bandage, InkCross, PaperCard, PaperFrame, StickFigure } from "../components/icons";
import { DrawPath } from "../components/viz";
import { geo } from "../components/map";

const INK = C.ink;
const inkLabel = { color: INK, shadow: false } as const;

/** Ink map of the New Jersey coast (Natural Earth coastline) */
const NJMap: React.FC<{ marks?: { beaches?: number; creek?: number; creekMarks?: number }; t: number }> = ({ marks = {}, t }) => {
  const g = geo.nj;
  const s = 1080 / g.h;
  const ox = 960 - (g.w * s) / 2;
  const P = (p: readonly number[] | number[]) => [ox + p[0] * s, p[1] * s];
  const [mx, my] = P(g.creekMouth as unknown as number[]);
  const [tx, ty] = P(g.matawan as unknown as number[]);
  const creek = `M${mx},${my} C${mx - 30},${my + 30} ${mx - 10},${my + 70} ${(mx + tx) / 2 - 40},${(my + ty) / 2 + 40} C${tx + 10},${ty + 20} ${tx - 40},${ty + 40} ${tx - 90},${ty + 70}`;
  const beaches = [P(g.beachHaven as unknown as number[]), P(g.springLake as unknown as number[])];
  return (
    <g>
      <g transform={`translate(${ox},0) scale(${s})`}>
        <path d={g.coast} fill="none" stroke={INK} strokeWidth={2.4 / s} opacity={0.85} />
      </g>
      {/* hatched sea texture */}
      {Array.from({ length: 16 }).map((_, i) => (
        <path key={i} d={`M${1350 + (i % 4) * 90},${200 + Math.floor(i / 4) * 200} q 20,-10 40,0 q 20,10 40,0`} stroke={INK} strokeWidth={2} fill="none" opacity={0.35} />
      ))}
      <text x={1560} y={130} fontFamily={FONT.old} fontWeight={700} fontSize={44} fill={INK} opacity={0.8} fontStyle="italic">Atlantic</text>
      <text x={420} y={150} fontFamily={FONT.old} fontWeight={700} fontSize={54} fill={INK} opacity={0.85}>New Jersey</text>
      {/* compass */}
      <g transform="translate(1720,900)" opacity={0.7}>
        <path d="M0,-70 L12,0 L0,70 L-12,0 Z M-70,0 L0,-12 L70,0 L0,12 Z" fill={INK} />
        <circle r={24} fill="none" stroke={INK} strokeWidth={2} />
      </g>
      {marks.beaches !== undefined && t >= marks.beaches && beaches.map(([x, y], i) => (
        <g key={i} opacity={prog(t, marks.beaches! + i * 0.25, 0.15)}><InkCross x={x + 26} y={y} s={0.9} /></g>
      ))}
      {marks.creek !== undefined && t >= marks.creek && <DrawPath d={creek} p={prog(t, marks.creek, 0.9, easeInOut)} stroke={INK} w={5} />}
      {marks.creekMarks !== undefined && t >= marks.creekMarks &&
        [0.35, 0.65, 0.95].map((f, i) => {
          const x = mx + (tx - 90 - mx) * f;
          const y = my + (ty + 70 - my) * f;
          return <g key={i} opacity={prog(t, marks.creekMarks! + i * 0.2, 0.15)}><InkCross x={x} y={y} s={0.6} /></g>;
        })}
    </g>
  );
};

// S32 — Has a bull shark ever actually come for people?
export const S32: React.FC = () => {
  const { t, at, dur } = useScene();
  const fade = prog(t, 0, 1.0);
  return (
    <AbsoluteFill>
      <PaperFrame>
        <Camera from={1.08} to={1} dur={dur}>
          <Svg>
            <NJMap t={t} />
          </Svg>
        </Camera>
      </PaperFrame>
      <AbsoluteFill style={{ opacity: 1 - fade }}>
        <Water kind="murk" />
      </AbsoluteFill>
      <Label text="HAS IT EVER HAPPENED?" t0={at("people")} pos="bottom" {...inkLabel} />
    </AbsoluteFill>
  );
};

// S33 — Most likely, yes. July 1916, 12 days, 4 killed, 1 injured
export const S33: React.FC = () => {
  const { t, at, dur } = useScene();
  const yes = at("yes");
  const cut = at("july") - 0.1;
  if (t < cut) {
    return (
      <PaperFrame>
        <Label text="YES." t0={yes} pos="center" size={170} grow {...inkLabel} />
      </PaperFrame>
    );
  }
  const killed = at("killed");
  return (
    <AbsoluteFill style={{ background: "#16110C" }}>
      <Camera from={1} to={1.08} dur={dur - cut} t0={cut}>
        <PaperCard x={960} y={500} w={980} h={740} rot={-2}>
          <div style={{ position: "absolute", left: 60, right: 60, top: 50, height: 10, background: INK }} />
          <div style={{ position: "absolute", left: 60, right: 60, top: 70, height: 3, background: INK }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", fontFamily: FONT.old, fontWeight: 700, fontSize: 64, color: INK }}>JULY 1916</div>
          <div style={{ position: "absolute", left: 60, right: 60, top: 210, height: 3, background: INK }} />
          {Array.from({ length: 3 }).map((_, c) => (
            <div key={c} style={{ position: "absolute", left: 60 + c * 290, top: 240, width: 260 }}>
              {Array.from({ length: 11 }).map((__, r) => (
                <div key={r} style={{ height: 8, marginBottom: 14, width: `${70 + rnd(c * 20 + r) * 30}%`, background: INK, opacity: 0.28 }} />
              ))}
            </div>
          ))}
          <div style={{ position: "absolute", left: 0, right: 0, top: 545, display: "flex", justifyContent: "center", gap: 46 }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <svg key={i} width={90} height={90} viewBox="-45 -45 90 90" style={{ opacity: prog(t, killed + i * 0.18, 0.15) }}>
                {i < 4 ? <InkCross s={1.4} /> : <Bandage s={1.1} />}
              </svg>
            ))}
          </div>
        </PaperCard>
      </Camera>
      <Grain opacity={0.08} />
      <Tag text="NEW JERSEY · USA" t0={cut} y={60} light />
      <Label text="JULY 1916 · 12 DAYS" t0={at("12")} pos="top" t1={killed - 0.1} />
      <Label text="4 KILLED · 1 INJURED" t0={killed} pos="bottom" />
    </AbsoluteFill>
  );
};

// S34 — The first attacks on beaches; the last three in Matawan Creek, miles inland
export const S34: React.FC = () => {
  const { t, at, dur } = useScene();
  const b = at("beaches");
  const m = at("matawan");
  const inl = at("inland");
  const g = geo.nj;
  const s = 1080 / g.h;
  const ox = 960 - (g.w * s) / 2;
  const [tx, ty] = (g.matawan as unknown as number[]).map((v, i) => (i === 0 ? ox + v * s : v * s));
  const z = range(t, [m - 0.4, m + 0.8], [1, 2.1], easeInOut);
  return (
    <PaperFrame>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${tx}px ${ty}px` }}>
        <Svg>
          <NJMap t={t} marks={{ beaches: b, creek: m - 0.3, creekMarks: m + 0.5 }} />
        </Svg>
      </AbsoluteFill>
      <Label text="BEACHES" t0={b} t1={m - 0.4} pos="bottom" {...inkLabel} />
      <Label text="MATAWAN CREEK" t0={m} t1={inl - 0.1} pos="top" {...inkLabel} />
      <Label text="MILES INLAND" t0={inl} pos="bottom" {...inkLabel} />
    </PaperFrame>
  );
};

// S35 — A local sea captain; nobody believed him (dusk cross-section)
export const S35: React.FC = () => {
  const { t, at, dur } = useScene();
  const bel = at("believe");
  const bubble = 0.4;
  return (
    <AbsoluteFill>
      <Camera from={1} to={1.07} dur={dur} oy={500}>
        <Svg>
          <defs>
            <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3D454C" />
              <stop offset="1" stopColor="#7A7262" />
            </linearGradient>
            <linearGradient id="creekW" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#2B2414" />
              <stop offset="1" stopColor="#0D0B06" />
            </linearGradient>
          </defs>
          <rect width={1920} height={600} fill="url(#dusk)" />
          <rect y={600} width={1920} height={480} fill="url(#creekW)" />
          <path d="M1100,600 C1200,560 1400,540 1920,540 L1920,1080 L1240,1080 C1200,900 1160,700 1100,600 Z" fill="#2A2418" />
          <path d="M0,600 C200,560 500,570 700,600 Z" fill="#2A2418" />
          <BullShark x={500} y={820} s={0.45} color="#1E1A12" belly="#2A2418" id="s35" opacity={0.7} />
          <StickFigure x={1300} y={500} s={1.1} hat point={1} color="#1A1A1C" />
          {[1520, 1640, 1760].map((x, i) => (
            <StickFigure key={x} x={x} y={500 + i * 6} s={1.0} shake={t > bel - 0.3} color="#1A1A1C" />
          ))}
          {t >= bubble && (
            <g opacity={prog(t, bubble, 0.2)}>
              <rect x={1060} y={150} width={290} height={120} rx={20} fill={C.paper} />
              <path d="M1220,270 L1260,320 L1270,270 Z" fill={C.paper} />
              <text x={1205} y={230} textAnchor="middle" fontFamily={FONT.head} fontSize={52} fill={INK}>SHARK?</text>
              {t >= bel && <path d="M1080,170 L1330,250" stroke={INK} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={`${prog(t, bel, 0.25)} 1`} />}
            </g>
          )}
        </Svg>
      </Camera>
      <Tag text="MATAWAN CREEK · JULY 1916" t0={0.1} />
      <Label text="NOBODY {BELIEVED} HIM" t0={bel} pos="bottom" />
    </AbsoluteFill>
  );
};

const SuspectCard: React.FC<{ x: number; name: string; t0: number; t: number; children: React.ReactNode; hi?: boolean }> = ({ x, name, t0, t, children, hi }) => (
  <g opacity={prog(t, t0, 0.25)}>
    <rect x={x - 330} y={240} width={660} height={460} rx={8} fill="#1E2529" stroke={hi ? C.accent : "#4A555B"} strokeWidth={hi ? 4 : 2} />
    {children}
    <rect x={x - 200} y={640} width={400} height={84} rx={6} fill="#0B0F11" />
    <text x={x} y={694} textAnchor="middle" fontFamily={FONT.head} fontSize={36} letterSpacing="0.05em" fill={hi ? C.accent : C.white}>{name}</text>
  </g>
);

// S36 — Suspects: great white (caught nearby) vs bull shark (better fit)
export const S36: React.FC = () => {
  const { t, at, dur } = useScene();
  const wh = at("white");
  const fit = at("fit");
  const br = at("brackish");
  const z = t < fit ? range(t, [0, fit], [1.25, 1.3]) : range(t, [fit, fit + 0.8, dur], [1.3, 1.0, 1.04], easeInOut);
  const ox = t < fit ? 560 : range(t, [fit, fit + 0.8], [560, 960], easeInOut);
  return (
    <AbsoluteFill style={{ background: "#11161A" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${ox}px 480px` }}>
        <Svg>
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={i} x1={0} x2={1920} y1={200 + i * 70} y2={200 + i * 70} stroke="#2A3237" strokeWidth={2} />
          ))}
          <SuspectCard x={560} name="GREAT WHITE" t0={0} t={t}>
            <GreatWhite x={560} y={440} s={0.5} id="s36a" />
            {t >= wh && <text x={820} y={340} fontFamily={FONT.head} fontSize={110} fill={C.white} opacity={prog(t, wh, 0.2)}>?</text>}
          </SuspectCard>
          <SuspectCard x={1360} name="BULL SHARK" t0={fit - 0.6} t={t} hi>
            <BullShark x={1360} y={450} s={0.5} id="s36b" />
          </SuspectCard>
        </Svg>
        {t >= br && (
          <div style={{ position: "absolute", left: 1360 - 300, top: 760, width: 600, height: 90, display: "flex", alignItems: "center", justifyContent: "center", gap: 24, background: C.box, borderRadius: 10, opacity: prog(t, br, 0.2), fontFamily: FONT.head, fontSize: 38, letterSpacing: "0.04em", color: C.white }}>
            BRACKISH WATER <CheckIcon size={48} />
          </div>
        )}
      </AbsoluteFill>
      <Label text="SUSPECT #1: GREAT WHITE" t0={wh} t1={fit - 0.1} pos="top" />
      <Label text="BETTER FIT: {BULL SHARK}" t0={fit} pos="top" />
    </AbsoluteFill>
  );
};

// S37 — To be fair: unproven, still debated; inspired Jaws
export const S37: React.FC = () => {
  const { t, at, dur } = useScene();
  const novel = at("novel") - 0.1;
  if (t >= novel) {
    const jaws = at("jaws");
    return (
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #4A3424 0%, #24180F 70%)" }}>
        <Camera from={1} to={1.08} dur={dur - novel} t0={novel}>
          <div style={{ position: "absolute", left: 960 - 230, top: 170, width: 460, height: 640, background: "linear-gradient(160deg,#1C2A30,#0E161A)", borderRadius: 6, boxShadow: "0 30px 70px rgba(0,0,0,0.65)", transform: `rotate(-3deg) scale(${0.9 + 0.1 * prog(t, novel, 0.25)})`, opacity: prog(t, novel, 0.2) }}>
            <div style={{ position: "absolute", left: 30, right: 30, top: 30, bottom: 30, border: "2px solid #C9C3B3", opacity: 0.6 }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: FONT.head, fontSize: 120, letterSpacing: "0.08em", color: "#E9E3D3" }}>JAWS</div>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, textAlign: "center", fontFamily: FONT.cap, fontWeight: 600, fontSize: 30, letterSpacing: "0.2em", color: "#C9C3B3" }}>1974</div>
          </div>
        </Camera>
        <Label text="→ INSPIRED {JAWS}" t0={jaws} pos="bottom" />
      </AbsoluteFill>
    );
  }
  const prove = at("prove");
  return (
    <AbsoluteFill style={{ background: "#11161A" }}>
      <Camera from={1} to={1.06} dur={novel}>
        <Svg>
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={i} x1={0} x2={1920} y1={200 + i * 70} y2={200 + i * 70} stroke="#2A3237" strokeWidth={2} />
          ))}
          <SuspectCard x={560} name="GREAT WHITE" t0={-1} t={t}>
            <GreatWhite x={560} y={440} s={0.5} id="s37a" />
          </SuspectCard>
          <SuspectCard x={1360} name="BULL SHARK" t0={-1} t={t} hi>
            <BullShark x={1360} y={450} s={0.5} id="s37b" />
          </SuspectCard>
        </Svg>
        <Stamp text="UNPROVEN" t0={prove} x={560} y={460} size={64} color={C.white} />
        <Stamp text="UNPROVEN" t0={prove + 0.25} x={1360} y={460} size={64} color={C.white} rot={5} />
      </Camera>
      <Label text="STILL DEBATED" t0={at("argue")} pos="bottom" />
    </AbsoluteFill>
  );
};
