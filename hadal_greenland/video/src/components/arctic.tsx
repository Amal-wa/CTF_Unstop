import React from "react";
import { C, H, rnd, useT, W } from "../lib";

/* ------------------------------------------------------------------ GREENLAND SHARK
 * Defining features (checked against field guides): thick cylindrical body, short ROUNDED blunt snout,
 * tiny eye, TWO SMALL dorsal fins of similar size set far back, NO anal fin, small pectorals,
 * heterocercal tail with a modest lower lobe, small low gill slits. Optional pale copepod hanging from the eye.
 * Facing right, ~880 px long at s=1, origin = body centre. */
const GS_BODY =
  "M1000,196 C1002,160 978,128 930,114 C860,96 760,88 650,90 C520,94 400,112 290,140 C240,152 205,160 172,166 L172,206 C220,220 300,244 420,266 C560,290 720,294 840,276 C930,262 996,236 1000,196 Z";
const GS_TOP = "M1000,196 C1002,160 978,128 930,114 C860,96 760,88 650,90 C520,94 400,112 290,140 C240,152 205,160 172,166";
const GS_TAIL = "M196,162 C160,146 118,112 74,66 C84,112 100,150 124,186 C104,214 90,236 80,258 C118,240 156,220 198,208 Z";
const GS_D1 = "M600,92 C584,66 560,50 532,46 C538,64 532,84 512,98 Z";
const GS_D2 = "M408,112 C394,90 372,78 348,76 C354,94 348,110 330,124 Z";
const GS_PEC = "M830,272 C810,304 778,326 742,336 C756,312 770,292 776,278 Z";
const GS_PELVIC = "M470,280 L428,310 L424,276 Z";

export const GreenlandShark: React.FC<{
  x: number; y: number; s?: number; flip?: boolean; rot?: number; opacity?: number; swim?: number; id?: string;
  color?: string; belly?: string; parasite?: boolean; mouthOpen?: number; glint?: number; still?: boolean;
}> = ({ x, y, s = 0.5, flip, rot = 0, opacity = 1, swim = 1, id = "gs", color, belly, parasite = true, mouthOpen = 0, glint = 0, still }) => {
  const t = useT();
  const body = color ?? "#4E5356";
  const bel = belly ?? "#6E7376";
  // one slow tail beat every ~7 s (the fact the video keeps repeating): a smooth pulse, mostly still
  const ph = (t * swim) % 7;
  const beat = still ? 0 : ph < 2.2 ? Math.sin((ph / 2.2) * Math.PI * 2) * 9 : 0;
  const pec = Math.sin(t * 0.8) * 2;
  const H0 = [880, 250], F = [992, 226];
  const ang = mouthOpen * 26;
  const layer = (
    <>
      <path d={GS_BODY} fill={body} />
      <g clipPath={`url(#gsc${id})`}>
        <rect x={150} y={170} width={880} height={160} fill={`url(#gsb${id})`} />
        <rect x={150} y={60} width={880} height={270} fill={`url(#str${id})`} />
        {/* faint mottling */}
        {Array.from({ length: 26 }).map((_, i) => (
          <ellipse key={i} cx={240 + rnd(i * 3 + 1) * 700} cy={110 + rnd(i * 7 + 2) * 120} rx={8 + rnd(i) * 14} ry={5 + rnd(i + 5) * 8} fill="#000" opacity={0.07} />
        ))}
      </g>
      <path d={GS_TOP} fill="none" stroke={C.rim} strokeWidth={4} opacity={0.42} />
    </>
  );
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s}) translate(-590,-190)`} opacity={opacity}>
      <defs>
        <pattern id={`str${id}`} width="7" height="10" patternUnits="userSpaceOnUse">
          <rect width="1.2" height="10" fill="#000" opacity="0.10" />
        </pattern>
        <clipPath id={`gsc${id}`}><path d={GS_BODY} /></clipPath>
        <linearGradient id={`gsb${id}`} x1="0" y1="170" x2="0" y2="300" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={bel} stopOpacity="0" />
          <stop offset="0.5" stopColor={bel} stopOpacity="0.55" />
          <stop offset="1" stopColor={bel} stopOpacity="0.7" />
        </linearGradient>
      </defs>
      <g transform={`rotate(${beat} 196 186)`}><path d={GS_TAIL} fill={body} /></g>
      <path d={GS_D2} fill={body} />
      <path d={GS_D1} fill={body} />
      {mouthOpen <= 0.001 ? (
        layer
      ) : (
        <>
          <defs>
            <clipPath id={`ju${id}`}><path d={`M-100,-300 L1300,-300 L1300,${F[1]} L${H0[0]},${H0[1]} L${H0[0]},700 L-100,700 Z`} /></clipPath>
            <clipPath id={`jl${id}`}><path d={`M${H0[0]},${H0[1]} L1300,${F[1]} L1300,700 L${H0[0]},700 Z`} /></clipPath>
          </defs>
          {/* dark mouth interior (suction gape) */}
          <path d={`M${H0[0] - 6},${H0[1] - 4} L${F[0] + 10},${F[1] - 4} L${F[0] + 4},${F[1] + 40 * mouthOpen} Z`} fill="#0B0809" />
          <g clipPath={`url(#ju${id})`}>{layer}</g>
          <g transform={`rotate(${ang} ${H0[0]} ${H0[1]})`}><g clipPath={`url(#jl${id})`}>{layer}</g></g>
        </>
      )}
      <g transform={`rotate(${pec} 800 276)`}>
        <path d={GS_PEC} fill={body} />
        <path d={GS_PEC} fill="#000" opacity="0.18" />
      </g>
      <path d={GS_PELVIC} fill={body} />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${822 - i * 13},${206} C${818 - i * 13},${220} ${818 - i * 13},${232} ${821 - i * 13},${244}`} stroke="#000" strokeOpacity={0.25} strokeWidth={3} fill="none" />
      ))}
      {mouthOpen <= 0.001 && <path d="M990,232 C968,246 936,252 904,248" stroke="#000" strokeOpacity={0.32} strokeWidth={3} fill="none" />}
      <circle cx={934} cy={160} r={6.5} fill="#0A0C0D" />
      <circle cx={935.5} cy={158.5} r={1.8} fill="#fff" opacity={0.45 + 0.55 * glint} />
      {glint > 0 && <circle cx={934} cy={160} r={18} fill={C.accent} opacity={0.25 * glint} />}
      {parasite && (
        <g>
          <path d={`M934,166 C${928 + Math.sin(t * 0.9) * 3},184 ${938 + Math.sin(t * 0.7) * 4},198 ${930 + Math.sin(t * 0.8) * 5},214`} stroke="#CFC7A8" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.85} />
          <path d={`M${930 + Math.sin(t * 0.8) * 5},214 l-4,9 M${930 + Math.sin(t * 0.8) * 5},214 l5,8`} stroke="#CFC7A8" strokeWidth={3} strokeLinecap="round" opacity={0.75} />
        </g>
      )}
    </g>
  );
};

/* ------------------------------------------------------------------ RINGED SEAL
 * Facing right, ~420 px long at s=1, origin = body centre. Pale rings on a grey back. YOU-marker = thin cyan halo. */
const SEAL_BODY =
  "M398,72 C400,42 378,22 348,22 C322,22 306,30 290,36 C244,20 172,16 112,30 C70,40 40,56 14,70 L14,86 C40,100 76,116 118,124 C184,136 262,132 314,116 C362,104 396,98 398,72 Z";
export const Seal: React.FC<{ x: number; y: number; s?: number; rot?: number; flip?: boolean; opacity?: number; sleep?: boolean; you?: number; id?: string }> = ({
  x, y, s = 1, rot = 0, flip, opacity = 1, sleep = true, you = 0, id = "seal",
}) => {
  const t = useT();
  const fl = Math.sin(t * (sleep ? 0.7 : 4)) * (sleep ? 3 : 10);
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s}) translate(-200,-72)`} opacity={opacity}>
      <defs>
        <clipPath id={`sc${id}`}><path d={SEAL_BODY} /></clipPath>
      </defs>
      {you > 0 && <path d={SEAL_BODY} fill="none" stroke={C.accent} strokeWidth={10} opacity={0.35 * you} />}
      <g transform={`rotate(${fl} 16 80)`}>
        <path d="M22,70 C0,56 -24,40 -44,36 C-34,56 -30,70 -36,80 C-28,90 -30,106 -42,126 C-20,118 2,102 22,88 Z" fill="#5E6468" />
      </g>
      <path d={SEAL_BODY} fill="#7A8084" />
      <g clipPath={`url(#sc${id})`}>
        <rect x={0} y={88} width={400} height={60} fill="#A9AEB1" opacity={0.5} />
        {Array.from({ length: 16 }).map((_, i) => (
          <ellipse key={i} cx={60 + rnd(i * 5 + 3) * 270} cy={44 + rnd(i * 9 + 1) * 44} rx={7 + rnd(i) * 5} ry={5 + rnd(i + 2) * 3} fill="none" stroke="#C3C7C9" strokeWidth={2.2} opacity={0.55} />
        ))}
      </g>
      <path d="M398,72 C400,42 378,22 348,22 C322,22 306,30 290,36 C244,20 172,16 112,30 C70,40 40,56 14,70" fill="none" stroke="#A7AEB2" strokeWidth={3} opacity={0.6} />
      <g transform={`rotate(${Math.sin(t * 0.9) * 4} 266 110)`}>
        <path d="M276,108 C270,130 256,146 236,154 C244,134 248,122 250,112 Z" fill="#5E6468" />
      </g>
      {/* face */}
      {sleep ? <path d="M346,48 q7,5 14,0" stroke="#111" strokeWidth={3.5} fill="none" strokeLinecap="round" /> : <circle cx={354} cy={48} r={7} fill="#0A0C0D" />}
      <ellipse cx={396} cy={66} rx={6} ry={5} fill="#1B1D1E" />
      <path d="M392,80 q-10,6 -22,4" stroke="#1B1D1E" strokeWidth={2.5} fill="none" opacity={0.6} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M388,${72 + i * 5} q16,${2 + i * 3} 30,${4 + i * 6}`} stroke="#D9DCDD" strokeWidth={1.4} fill="none" opacity={0.6} />
      ))}
    </g>
  );
};

/* ------------------------------------------------------------------ POLAR BEAR (side, walking/sniffing), ~300 px long at s=1, origin = feet centre */
export const PolarBear: React.FC<{ x: number; y: number; s?: number; flip?: boolean; walk?: number; sniff?: number; opacity?: number }> = ({ x, y, s = 1, flip, walk = 1, sniff = 0, opacity = 1 }) => {
  const t = useT();
  const ph = t * 3.2 * walk;
  const leg = (i: number) => Math.sin(ph + (i % 2 ? Math.PI : 0) + (i > 1 ? 0.6 : 0)) * 14 * Math.min(1, walk);
  const head = sniff * (6 + Math.sin(t * 5) * 3);
  const fur = "#E4E0D3", shade = "#BEB8A8";
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s}) translate(-160,-150)`} opacity={opacity}>
      {[0, 1, 2, 3].map((i) => {
        const lx = [70, 96, 214, 238][i];
        return (
          <g key={i} transform={`rotate(${leg(i)} ${lx} 100)`}>
            <rect x={lx - 15} y={92} width={30} height={58} rx={12} fill={i % 2 ? fur : shade} />
          </g>
        );
      })}
      <path d="M40,64 C58,30 140,22 204,36 C236,44 252,54 262,70 L262,104 C244,116 214,122 190,120 L64,120 C38,116 28,92 40,64 Z" fill={fur} />
      <path d="M48,106 C80,118 150,122 230,112" stroke={shade} strokeWidth={6} fill="none" opacity={0.6} />
      <g transform={`rotate(${head} 256 74)`}>
        <path d="M244,58 C262,48 288,54 300,70 C312,84 318,96 316,104 C306,110 290,108 276,104 C262,100 248,94 240,84 Z" fill={fur} />
        <circle cx={262} cy={58} r={8} fill={shade} />
        <circle cx={292} cy={78} r={3.4} fill="#16181A" />
        <ellipse cx={315} cy={100} rx={5} ry={4} fill="#16181A" />
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ ARCTIC NIGHT: stars + moon (draw in the air above the ice) */
export const NightSky: React.FC<{ h: number; moon?: { x: number; y: number }; aurora?: number }> = ({ h, moon, aurora = 0 }) => {
  const t = useT();
  return (
    <g>
      {Array.from({ length: 90 }).map((_, i) => {
        const sx = rnd(i * 3 + 11) * W, sy = rnd(i * 7 + 5) * h * 0.95;
        return <circle key={i} cx={sx} cy={sy} r={0.8 + rnd(i) * 1.6} fill="#E8F2F5" opacity={0.25 + 0.5 * Math.abs(Math.sin(t * 0.8 + i))} />;
      })}
      {aurora > 0 && (
        <path d={`M-50,${h * 0.35} C400,${h * 0.15 + Math.sin(t * 0.3) * 20} 900,${h * 0.45} 1300,${h * 0.22 + Math.cos(t * 0.25) * 20} S1900,${h * 0.3} 2000,${h * 0.2}`}
          stroke="#7FA9A4" strokeWidth={70} fill="none" opacity={0.07 * aurora} style={{ filter: "blur(18px)" }} />
      )}
      {moon && (
        <g>
          <defs>
            <mask id="moonm">
              <circle cx={moon.x} cy={moon.y} r={34} fill="#fff" />
              <circle cx={moon.x + 14} cy={moon.y - 7} r={30} fill="#000" />
            </mask>
            <radialGradient id="moonglow">
              <stop offset="0" stopColor="#DDE7EA" stopOpacity="0.12" />
              <stop offset="1" stopColor="#DDE7EA" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx={moon.x} cy={moon.y} r={110} fill="url(#moonglow)" />
          <circle cx={moon.x} cy={moon.y} r={34} fill="#E4ECEE" mask="url(#moonm)" />
        </g>
      )}
    </g>
  );
};

/** Sea-ice sheet in cross-section between y0 (top/snow) and y1 (water line), optional breathing hole at hx (width hw). */
export const IceSheet: React.FC<{ y0: number; y1: number; hx?: number; hw?: number; light?: number }> = ({ y0, y1, hx, hw = 110, light = 0 }) => {
  const segs: [number, number][] = hx === undefined ? [[-40, W + 40]] : [[-40, hx - hw / 2], [hx + hw / 2, W + 40]];
  const under = (a: number, b: number) => {
    const pts: string[] = [];
    for (let x = b; x >= a; x -= 40) pts.push(`${x},${y1 + 10 + Math.sin(x / 70) * 8 + rnd(Math.floor(x / 40)) * 14}`);
    return pts.join(" L");
  };
  return (
    <g>
      <defs>
        <linearGradient id="iceg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#DCE8EC" />
          <stop offset="0.25" stopColor="#9FBAC4" />
          <stop offset="1" stopColor="#4D6F7C" />
        </linearGradient>
      </defs>
      {segs.map(([a, b], i) => (
        <g key={i}>
          <path d={`M${a},${y0} L${b},${y0} L${b},${y1} L${under(a, b)} Z`} fill="url(#iceg)" opacity={0.95} />
          <path d={`M${a},${y0} L${b},${y0}`} stroke="#F4F8F9" strokeWidth={6} opacity={0.9} />
          {[0.35, 0.62, 0.84].map((k, j) => (
            <path key={j} d={`M${a},${y0 + (y1 - y0) * k} ${Array.from({ length: Math.ceil((b - a) / 60) + 1 }).map((_, q) => `L${a + q * 60},${y0 + (y1 - y0) * k + Math.sin(q * 1.3 + j) * 3}`).join(" ")}`} stroke="#EAF3F5" strokeWidth={2} fill="none" opacity={0.22 - j * 0.05} />
          ))}
        </g>
      ))}
      {light > 0 && <rect x={0} y={y0} width={W} height={y1 - y0 + 30} fill="#FFFFFF" opacity={0.1 * light} />}
    </g>
  );
};

/** Darkness gradient below a depth (for "under you, in the dark"). */
export const DeepDark: React.FC<{ from: number; opacity?: number }> = ({ from, opacity = 1 }) => (
  <g opacity={opacity}>
    <defs>
      <linearGradient id="ddk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.92" />
      </linearGradient>
    </defs>
    <rect x={-200} y={from} width={W + 400} height={H * 2} fill="url(#ddk)" />
  </g>
);

/** Small "Zzz" bubbles rising from a sleeping animal. */
export const Zzz: React.FC<{ x: number; y: number; t0?: number }> = ({ x, y, t0 = 0 }) => {
  const t = useT();
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const p = ((t - t0) * 0.35 + i / 3) % 1;
        if (t < t0) return null;
        return (
          <text key={i} x={x + p * 40 + i * 6} y={y - p * 110} fill={C.white} opacity={Math.sin(p * Math.PI) * 0.8} fontFamily="'Archivo Black'" fontSize={20 + i * 8}>
            z
          </text>
        );
      })}
    </g>
  );
};
