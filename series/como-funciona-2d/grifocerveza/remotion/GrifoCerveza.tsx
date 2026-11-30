// Dibujos SVG del episodio «Cómo sale la cerveza del grifo». Coordenadas absolutas de 1080×1920. Aparatos genéricos, sin marcas.
// Colores: cian = gas/frío, ámbar = cerveza, blanco = espuma, naranja = calor, rojo = error.
import React from "react";
import { K, FONT, clamp01 } from "./kit2d/Kit";

export const C = { case1: "#2B4A72", case2: "#3E6AA0", case3: "#9FB3CC", ink: "#06101F", inner: "#0B1A30", metal: "#6B7C93", paper: "#E8EEF5", beer: "#F2B134", beerD: "#C98A1C", foam: "#FFF7E0" };

export const Flow: React.FC<{ d: string; t: number; color?: string; w?: number; o?: number; speed?: number; dash?: string }> = ({ d, t, color = K.cold, w = 10, o = 1, speed = 160, dash = "22 18" }) => o <= 0.01 ? null : (
  <g opacity={o}>
    <path d={d} fill="none" stroke={color} strokeOpacity={0.22} strokeWidth={w + 8} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} strokeDashoffset={-t * speed} />
  </g>
);

/** Tubo (pared gris + interior oscuro) con flujo opcional. */
const Pipe: React.FC<{ d: string; t: number; flow?: number; color?: string; w?: number; speed?: number; hi?: boolean }> = ({ d, t, flow = 0, color = C.beer, w = 16, speed = 220, hi = false }) => (
  <g>
    <path d={d} fill="none" stroke={hi ? K.flow : C.case3} strokeWidth={w + 12} strokeLinecap="round" strokeLinejoin="round" style={hi ? { filter: `drop-shadow(0 0 12px ${K.flow})` } : undefined} />
    <path d={d} fill="none" stroke={C.inner} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    {flow > 0.01 && <path d={d} fill="none" stroke={color} strokeWidth={w - 4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="26 16" strokeDashoffset={-t * speed} opacity={flow} />}
  </g>
);

/** Botella de gas (dióxido de carbono) con válvula. */
export const GasBottle: React.FC<{ x?: number; y?: number; s?: number; hi?: number; o?: number }> = ({ x = 140, y = 800, s = 1, hi = 0, o = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <rect x={-52} y={-120} width={104} height={250} rx={44} fill={C.case2} stroke={hi > 0.05 ? K.cold : C.ink} strokeWidth={hi > 0.05 ? 8 : 6} style={hi > 0.05 ? { filter: `drop-shadow(0 0 ${16 * hi}px ${K.cold})` } : undefined} />
    <rect x={-20} y={-160} width={40} height={50} rx={10} fill={C.case3} stroke={C.ink} strokeWidth={5} />
    <rect x={-40} y={-80} width={80} height={44} rx={10} fill={C.inner} />
    <text x={0} y={-48} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={K.cold}>CO₂</text>
  </g>
);

/** Barril en corte: cerveza abajo, gas arriba, tubo desde el fondo. */
export const Keg: React.FC<{ x?: number; y?: number; s?: number; t: number; gas?: number; hiGas?: number; hiTube?: number; o?: number; level?: number }> = ({ x = 410, y = 720, s = 1, t, gas = 0, hiGas = 0, hiTube = 0, o = 1, level = 1 }) => {
  const top = -170, bot = 170; const beerTop = top + 100 + (1 - level) * 120;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
      <rect x={-130} y={top} width={260} height={bot - top} rx={36} fill={C.inner} stroke={C.ink} strokeWidth={8} />
      <clipPath id="kegclip"><rect x={-124} y={top + 4} width={248} height={bot - top - 8} rx={32} /></clipPath>
      <g clipPath="url(#kegclip)">
        <rect x={-130} y={beerTop} width={260} height={bot - beerTop} fill={C.beer} opacity={0.92} />
        <rect x={-130} y={top} width={260} height={beerTop - top} fill={K.cold} opacity={0.12 + 0.18 * hiGas} />
        {gas > 0.02 && Array.from({ length: 9 }).map((_, i) => <circle key={i} cx={-105 + i * 26 + ((i % 2) ? 6 : -6)} cy={top + 20 + ((t * 40 + i * 23) % (beerTop - top - 30))} r={5 + (i % 3)} fill={K.cold} opacity={gas * 0.8} />)}
      </g>
      <rect x={-130} y={top + 56} width={260} height={16} fill={C.case3} opacity={0.5} />
      <rect x={-130} y={bot - 70} width={260} height={16} fill={C.case3} opacity={0.5} />
      {/* tapón superior */}
      <rect x={-96} y={top - 26} width={192} height={30} rx={10} fill={C.case3} stroke={C.ink} strokeWidth={5} />
      <path d={`M60,${bot - 20} L60,${top - 26}`} stroke={hiTube > 0.05 ? K.flow : C.case3} strokeWidth={14} strokeLinecap="round" style={hiTube > 0.05 ? { filter: `drop-shadow(0 0 12px ${K.flow})` } : undefined} />
    </g>
  );
};

/** Grifo con asa. */
export const Faucet: React.FC<{ x?: number; y?: number; s?: number; pour?: number; t: number; o?: number }> = ({ x = 820, y = 500, s = 1, pour = 0, t, o = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <rect x={-50} y={-50} width={100} height={70} rx={16} fill={C.case3} stroke={C.ink} strokeWidth={6} />
    <rect x={-20} y={20} width={40} height={50} rx={8} fill={C.case3} stroke={C.ink} strokeWidth={5} />
    <g transform={`rotate(${-30 * (1 - pour)} 0 -50)`}><rect x={-14} y={-150} width={28} height={110} rx={12} fill={K.hot} stroke={C.ink} strokeWidth={5} /></g>
  </g>
);

/** Vaso con cerveza y espuma (frame 0-1). foam: altura de espuma; over: rebosa; bub: burbujas finas (nitro). */
export const Glass: React.FC<{ x: number; y: number; s?: number; t: number; fill?: number; foam?: number; over?: number; bub?: number; fine?: boolean; o?: number }> = ({ x, y, s = 1, t, fill = 1, foam = 0, over = 0, bub = 0, fine = false, o = 1 }) => {
  const gh = 260, w = 130; const bt = gh * (1 - fill * 0.78);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
      <path d={`M${-w / 2},0 L${w / 2},0 L${w / 2 - 14},${gh} L${-w / 2 + 14},${gh} Z`} fill="rgba(255,255,255,0.08)" stroke={C.case3} strokeWidth={6} strokeLinejoin="round" />
      <clipPath id={`gl${x}`}><path d={`M${-w / 2 + 4},4 L${w / 2 - 4},4 L${w / 2 - 17},${gh - 4} L${-w / 2 + 17},${gh - 4} Z`} /></clipPath>
      <g clipPath={`url(#gl${x})`}>
        <rect x={-w / 2} y={bt} width={w} height={gh - bt} fill={C.beer} opacity={0.95} />
        {bub > 0.02 && Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={-48 + (i * 17) % 96} cy={gh - ((t * (fine ? 30 : 70) + i * 29) % (gh - bt)) } r={fine ? 2.5 : 4 + (i % 3)} fill={K.white} opacity={bub * 0.7} />)}
        <rect x={-w / 2} y={bt - foam * 70} width={w} height={foam * 70 + 6} fill={C.foam} />
      </g>
      {over > 0.02 && (
        <g fill={C.foam} stroke={C.ink} strokeWidth={3}>
          <circle cx={-w / 2 - 6} cy={bt - foam * 70 + 10 + over * 30} r={20 * over} /><circle cx={w / 2 + 6} cy={bt - foam * 70 + 20 + over * 40} r={22 * over} />
          <circle cx={-10} cy={bt - foam * 70 - 12 * over} r={34 * over} /><circle cx={34} cy={bt - foam * 70 - 6 * over} r={26 * over} />
        </g>
      )}
    </g>
  );
};

/** Sistema completo: botella de gas → barril → tubo → grifo → vaso. */
export const Draught: React.FC<{ t: number; gas?: number; push?: number; hiGas?: number; hiTube?: number; pour?: number; glassFill?: number; foam?: number; o?: number }> = ({ t, gas = 0, push = 0, hiGas = 0, hiTube = 0, pour = 0, glassFill = 0, foam = 0, o = 1 }) => (
  <g opacity={o}>
    <Pipe d="M140,640 L140,540 L360,540 L360,556" t={t} flow={gas} color={K.cold} w={14} speed={200} />
    <Pipe d="M470,840 L470,560 L470,470 L820,470 L820,520" t={t} flow={push} w={14} speed={240} hi={hiTube > 0.05} />
    <GasBottle x={140} y={800} hi={hiGas} />
    <Keg x={410} y={730} t={t} gas={gas} hiGas={hiGas} hiTube={0} level={1} />
    <Faucet x={820} y={510} t={t} pour={pour} />
    {pour > 0.2 && <rect x={812} y={592} width={16} height={Math.max(0, 640 + 260 * (1 - glassFill * 0.78) - 592)} fill={C.beer} />}
    <Glass x={820} y={640} t={t} fill={glassFill} foam={foam} />
  </g>
);

/** Serpentín dentro de un enfriador (caja fría). */
export const CoilCooler: React.FC<{ t: number; flow?: number; cold?: number; cx?: number; cy?: number; s?: number; o?: number }> = ({ t, flow = 0, cold = 1, cx = 540, cy = 720, s = 1, o = 1 }) => {
  const d = "M-300,-130 L220,-130 q80,0 80,50 t-80,50 L-220,-30 q-80,0 -80,50 t80,50 L220,70 q80,0 80,50 t-80,50 L-300,170";
  return (
    <g transform={`translate(${cx},${cy}) scale(${s})`} opacity={o}>
      <rect x={-330} y={-200} width={660} height={430} rx={40} fill={K.cold} opacity={0.14 * cold} stroke={K.cold} strokeWidth={6} strokeOpacity={0.7 * cold} />
      {[-250, -80, 90, 260].map((x, i) => <path key={i} d={`M${x},-170 l12,24 l-12,24 l12,24 l-12,24`} fill="none" stroke={K.cold} strokeWidth={5} opacity={0.35 * cold} />)}
      <Pipe d={d} t={t} flow={flow} w={22} speed={200} />
      <path d={d} fill="none" stroke={cold > 0.5 ? K.cold : C.case3} strokeOpacity={0.35 * cold} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};

/** Termómetro simple (level 0-1, color por temperatura). */
export const Thermo: React.FC<{ x: number; y: number; level: number; color?: string; s?: number; o?: number }> = ({ x, y, level, color = K.hot, s = 1, o = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <rect x={-22} y={-160} width={44} height={260} rx={22} fill={C.inner} stroke={C.case3} strokeWidth={6} />
    <circle cx={0} cy={110} r={40} fill={color} stroke={C.case3} strokeWidth={6} />
    <rect x={-10} y={100 - 240 * level} width={20} height={240 * level} rx={10} fill={color} />
  </g>
);

/** Grifo de nitro: tubo con disco agujereado que frena el chorro; la espuma cae en cascada. */
export const NitroTap: React.FC<{ cx?: number; cy?: number; s?: number; t: number; flow?: number; o?: number }> = ({ cx = 540, cy = 700, s = 1, t, flow = 0, o = 1 }) => (
  <g transform={`translate(${cx},${cy}) scale(${s})`} opacity={o}>
    <rect x={-330} y={-60} width={470} height={120} rx={24} fill={C.case2} stroke={C.ink} strokeWidth={8} />
    <rect x={-300} y={-30} width={420} height={60} rx={12} fill={C.inner} />
    {flow > 0.01 && <path d="M-300,0 L100,0" stroke={C.beer} strokeWidth={36} strokeDasharray="40 20" strokeDashoffset={-t * 300} opacity={flow} />}
    {/* disco con agujeros */}
    <rect x={20} y={-70} width={26} height={140} rx={6} fill={K.flow} stroke={C.ink} strokeWidth={4} />
    {[-50, -20, 20, 50].map((yy) => <circle key={yy} cx={33} cy={yy} r={5} fill={C.inner} />)}
    {/* boca */}
    <rect x={100} y={-70} width={80} height={140} rx={16} fill={C.case3} stroke={C.ink} strokeWidth={6} />
    <rect x={120} y={60} width={40} height={50} rx={8} fill={C.case3} stroke={C.ink} strokeWidth={5} />
    {flow > 0.01 && (
      <g opacity={flow}>
        <rect x={132} y={110} width={16} height={150} fill={C.beer} />
        {Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={140 + (i % 2 ? 22 : -22) * (0.4 + (i % 3) * 0.3)} cy={130 + ((t * 120 + i * 37) % 160)} r={3} fill={K.white} />)}
      </g>
    )}
  </g>
);

/** Lata en corte con bolita hueca (widget). open: la lata se abre y la bolita suelta gas. */
export const Can: React.FC<{ cx?: number; cy?: number; s?: number; t: number; open?: number; o?: number }> = ({ cx = 540, cy = 720, s = 1, t, open = 0, o = 1 }) => (
  <g transform={`translate(${cx},${cy}) scale(${s})`} opacity={o}>
    <rect x={-130} y={-250} width={260} height={480} rx={30} fill={C.inner} stroke={C.case3} strokeWidth={10} />
    <rect x={-124} y={-100} width={248} height={324} rx={26} fill={C.beer} opacity={0.92} />
    <rect x={-124} y={-244} width={248} height={144} fill={K.cold} opacity={0.12} />
    <rect x={-60} y={-270} width={120} height={26} rx={10} fill={C.case3} stroke={C.ink} strokeWidth={5} transform={`rotate(${-open * 30} 60 -270)`} />
    <circle cx={0} cy={-60} r={42} fill={K.white} stroke={C.ink} strokeWidth={6} />
    <circle cx={14} cy={-44} r={8} fill={C.inner} />
    {open > 0.05 && Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={Math.cos(i * 1.9) * (40 + ((t * 60 + i * 13) % 80))} cy={-60 + Math.sin(i * 2.3) * (30 + ((t * 70 + i * 17) % 90))} r={4 + (i % 3)} fill={K.white} opacity={open * 0.8} />)}
  </g>
);

/** Bomba manual de aire conectada a un barril (se bombea con p). */
export const HandPump: React.FC<{ x: number; y: number; s?: number; t: number; o?: number }> = ({ x, y, s = 1, t, o = 1 }) => {
  const k = 0.5 + 0.5 * Math.sin(t * 6);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
      <rect x={-50} y={0} width={100} height={210} rx={20} fill={C.case1} stroke={C.case3} strokeWidth={6} />
      <rect x={-12} y={-150 + 90 * k} width={24} height={170} rx={8} fill={C.case3} stroke={C.ink} strokeWidth={4} />
      <rect x={-80} y={-170 + 90 * k} width={160} height={36} rx={16} fill={K.hot} stroke={C.ink} strokeWidth={5} />
      {Array.from({ length: 4 }).map((_, i) => <path key={i} d={`M${-30 + i * 20},${210} q10,30 0,60`} stroke={K.white} strokeOpacity={0.5} strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray="12 10" strokeDashoffset={-t * 80} />)}
    </g>
  );
};

/** Reloj de 24 horas con manecilla que gira (p 0-1). */
export const Clock: React.FC<{ x: number; y: number; p: number; s?: number; color?: string; o?: number }> = ({ x, y, p, s = 1, color = K.warn, o = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <circle r={100} fill={C.inner} stroke={color} strokeWidth={10} />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-86} x2={0} y2={-74} stroke={C.case3} strokeWidth={5} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-68} stroke={color} strokeWidth={10} strokeLinecap="round" transform={`rotate(${p * 360})`} />
    <circle r={9} fill={color} />
  </g>
);

/** Barras de mezcla de gas (porcentaje de nitrógeno vs CO₂). */
export const GasMix: React.FC<{ x: number; y: number; p: number; o?: number }> = ({ x, y, p, o = 1 }) => (
  <g transform={`translate(${x},${y})`} opacity={o}>
    <rect x={-300} y={-40} width={600} height={80} rx={20} fill={C.inner} stroke={C.case3} strokeWidth={6} />
    <rect x={-294} y={-34} width={588 * 0.75 * p} height={68} rx={14} fill={C.case3} />
    <rect x={-294 + 588 * 0.75 * p} y={-34} width={588 * 0.25 * p} height={68} rx={14} fill={K.cold} />
    {p > 0.4 && <text x={-294 + 588 * 0.375 * p} y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.ink}>NITRÓGENO</text>}
  </g>
);

export const Cross: React.FC<{ x: number; y: number; s?: number; p: number }> = ({ x, y, s = 1, p }) => p <= 0.02 ? null : (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={p} stroke={K.warn} strokeWidth={22} strokeLinecap="round">
    <line x1={-60} y1={-60} x2={60} y2={60} /><line x1={60} y1={-60} x2={-60} y2={60} />
  </g>
);
