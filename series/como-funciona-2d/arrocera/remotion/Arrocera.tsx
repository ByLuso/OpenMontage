// Dibujos SVG planos del episodio «Cómo funciona la arrocera». Sin marcas, sin personas.
// Código de color: naranja = calor, cian = agua/frío, amarillo = lo importante/magnetismo, blanco = vapor.
import React from "react";
import { K, FONT } from "./kit2d/Kit";

export const C = { case1: "#2B4A72", case2: "#3E6AA0", case3: "#9FB3CC", dark: "#0B1A30", steel: "#C9D6E6", rice: "#F3E9C9", grey: "#6B7F99" };

export const Steam: React.FC<{ x: number; y: number; w: number; h: number; t: number; n?: number; o?: number }> = ({ x, y, w, h, t, n = 8, o = 1 }) => (
  <g opacity={o}>
    {Array.from({ length: n }).map((_, i) => {
      const ph = (t * 0.3 + i / n) % 1;
      return <circle key={i} cx={x + w * ((i * 0.618) % 1) + 10 * Math.sin(t * 2 + i)} cy={y + h - ph * h} r={10 + 18 * ph} fill="#FFFFFF" opacity={0.5 * Math.sin(Math.PI * ph)} />;
    })}
  </g>
);

/** Interruptor magnético (origen: centro). mag: 1 = ferrita magnética, 0 = ya no. sw: 0 cerrado → 1 abierto. heat: 0..1 calor del plato. */
export const Thermostat: React.FC<{ mag?: number; sw?: number; heat?: number; t?: number; labels?: boolean }> = ({ mag = 1, sw = 0, heat = 0.5, t = 0 }) => {
  const mv = 36 * sw;
  const spring = (x: number) => {
    const y0 = 150 + mv, y1 = 230, n = 7;
    return `M ${x} ${y0} ` + Array.from({ length: n }).map((_, i) => `L ${x + (i % 2 ? 16 : -16)} ${y0 + ((i + 1) * (y1 - y0)) / (n + 1)}`).join(" ") + ` L ${x} ${y1}`;
  };
  return (
    <g>
      {/* fondo de la olla (arriba) */}
      <rect x={-170} y={-150} width={340} height={22} rx={6} fill={C.case3} />
      {/* ferrita */}
      <rect x={-70} y={-124} width={140} height={34} rx={6} fill={mag > 0.5 ? K.flow : C.grey} opacity={0.35 + 0.65 * mag} stroke={C.case3} strokeWidth={3} />
      {mag > 0.5 && [0, 1, 2].map((i) => <line key={i} x1={-40 + i * 40} y1={-84} x2={-40 + i * 40} y2={-56} stroke={K.flow} strokeWidth={4} strokeDasharray="4 6" opacity={0.8} />)}
      {/* imán + varilla + contacto (bajan al soltarse) */}
      <g transform={`translate(0 ${mv})`}>
        <rect x={-70} y={-56} width={140} height={46} rx={6} fill="#C9433B" stroke={C.case3} strokeWidth={3} />
        <rect x={-70} y={-56} width={70} height={46} rx={6} fill="#3E6AA0" />
        <rect x={-6} y={-10} width={12} height={132} fill={C.steel} />
        <rect x={-55} y={118} width={110} height={12} rx={4} fill="#E6B34A" />
      </g>
      {/* contacto fijo + cable */}
      <rect x={-55} y={96} width={110} height={12} rx={4} fill="#E6B34A" />
      <path d="M -55 102 L -150 102 L -150 -40" fill="none" stroke={sw < 0.5 ? K.flow : C.grey} strokeWidth={6} />
      <path d="M 55 102 L 150 102 L 150 -40" fill="none" stroke={sw < 0.5 ? K.flow : C.grey} strokeWidth={6} />
      {sw < 0.5 && <circle cx={0} cy={102} r={10 + 4 * Math.sin(t * 8)} fill={K.flow} opacity={0.8} />}
      {/* muelle */}
      <path d={spring(0)} fill="none" stroke={C.steel} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-110} y={230} width={220} height={16} rx={6} fill={C.case1} stroke={C.case3} strokeWidth={3} />
      {/* plato calefactor */}
      <rect x={-170} y={262} width={340} height={26} rx={8} fill={K.hot} opacity={0.25 + 0.75 * heat} />
    </g>
  );
};

/** Arrocera en corte. Origen: centro. water 0..1, rice 0..1 (grano hinchado), heat 0..1, lid 0..1 abierta, bubbles 0..1. */
export const Cooker: React.FC<{ t: number; water?: number; heat?: number; lid?: number; bubbles?: number; warm?: boolean }> = ({ t, water = 1, heat = 0.6, lid = 0, bubbles = 0, warm = false }) => {
  const wl = 40 + 150 * water; // alto del agua
  return (
    <g>
      {/* cuerpo */}
      <path d="M -300 250 L -300 20 Q -300 -60 -220 -60 L 220 -60 Q 300 -60 300 20 L 300 250 Q 300 290 260 290 L -260 290 Q -300 290 -300 250 Z" fill={C.case2} stroke={C.case3} strokeWidth={6} />
      {/* olla interior */}
      <path d="M -240 -50 L -240 190 Q -240 220 -210 220 L 210 220 Q 240 220 240 190 L 240 -50 Z" fill={C.dark} stroke={C.case3} strokeWidth={4} />
      {/* arroz y agua */}
      <rect x={-232} y={214 - 90} width={464} height={90} fill={C.rice} opacity={0.9} />
      {water > 0.02 && <rect x={-232} y={214 - 90 - wl * 0.55} width={464} height={wl * 0.55} fill={K.cold} opacity={0.55} />}
      {bubbles > 0 && [0, 1, 2, 3, 4, 5].map((i) => {
        const ph = (t * 1.2 + i / 6) % 1;
        return <circle key={i} cx={-190 + i * 76} cy={120 - 60 * ph} r={8} fill="#FFFFFF" opacity={bubbles * 0.7 * (1 - ph)} />;
      })}
      <Steam x={-200} y={-300} w={400} h={230} t={t} n={9} o={bubbles} />
      {/* plato calefactor */}
      <rect x={-250} y={236} width={500} height={22} rx={8} fill={K.hot} opacity={0.2 + 0.8 * heat} />
      {warm && <text x={0} y={280} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={K.flow}>●</text>}
      {/* tapa */}
      <g transform={`translate(-240 -55) rotate(${-70 * lid})`}>
        <path d="M 0 0 Q 240 -170 480 0 Z" fill={C.case1} stroke={C.case3} strokeWidth={6} />
        <circle cx={240} cy={-78} r={16} fill={C.case3} />
      </g>
      {/* asas */}
      <rect x={-340} y={60} width={44} height={26} rx={10} fill={C.case1} />
      <rect x={296} y={60} width={44} height={26} rx={10} fill={C.case1} />
      {/* patas */}
      <rect x={-220} y={290} width={80} height={22} rx={6} fill={C.case1} />
      <rect x={140} y={290} width={80} height={22} rx={6} fill={C.case1} />
    </g>
  );
};

/** Gráfica temperatura-tiempo: plana a ~100 °C y sube cuando se acaba el agua. p 0..1 avance. Origen: esquina sup. izq. */
export const Graph: React.FC<{ p: number; w?: number; h?: number; kink?: number }> = ({ p, w = 700, h = 360, kink = 0.55 }) => {
  const pts: string[] = [];
  const N = 60;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    if (u > p) break;
    const y = u < 0.15 ? h - h * (0.1 + 0.55 * (u / 0.15)) : u < kink ? h * 0.35 : h * 0.35 - h * 0.28 * Math.pow((u - kink) / (1 - kink), 0.8);
    pts.push(`${(u * w).toFixed(1)},${y.toFixed(1)}`);
  }
  return (
    <g>
      <line x1={0} y1={0} x2={0} y2={h} stroke={C.case3} strokeWidth={5} />
      <line x1={0} y1={h} x2={w} y2={h} stroke={C.case3} strokeWidth={5} />
      <line x1={0} y1={h * 0.35} x2={w} y2={h * 0.35} stroke={K.cold} strokeWidth={3} strokeDasharray="10 10" opacity={0.6} />
      {pts.length > 1 && <polyline points={pts.join(" ")} fill="none" stroke={K.hot} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  );
};

/** Magnetismo frente a temperatura: alto y cae en el punto de Curie. p 0..1. */
export const CurieGraph: React.FC<{ p: number; w?: number; h?: number }> = ({ p, w = 700, h = 340 }) => {
  const pts: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const u = i / 60;
    if (u > p) break;
    const y = u < 0.6 ? h * (0.15 + 0.12 * u) : h * (0.22 + (0.7) * (1 - Math.exp(-(u - 0.6) * 18)));
    pts.push(`${(u * w).toFixed(1)},${Math.min(y, h * 0.92).toFixed(1)}`);
  }
  return (
    <g>
      <line x1={0} y1={0} x2={0} y2={h} stroke={C.case3} strokeWidth={5} />
      <line x1={0} y1={h} x2={w} y2={h} stroke={C.case3} strokeWidth={5} />
      <line x1={w * 0.6} y1={0} x2={w * 0.6} y2={h} stroke={K.flow} strokeWidth={3} strokeDasharray="10 10" opacity={0.6} />
      {pts.length > 1 && <polyline points={pts.join(" ")} fill="none" stroke={K.flow} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  );
};

/** Olla doble (origen: centro de la base). */
export const DoublePot: React.FC<{ t: number; boil?: number }> = ({ t, boil = 1 }) => (
  <g>
    <path d="M -210 -250 L -210 -20 Q -210 0 -190 0 L 190 0 Q 210 0 210 -20 L 210 -250 Z" fill={C.case2} stroke={C.case3} strokeWidth={6} />
    <rect x={-200} y={-120} width={400} height={110} fill={K.cold} opacity={0.5} />
    <path d="M -140 -240 L -140 -60 Q -140 -40 -120 -40 L 120 -40 Q 140 -40 140 -60 L 140 -240 Z" fill={C.dark} stroke={C.case3} strokeWidth={5} />
    <rect x={-132} y={-150} width={264} height={102} fill={C.rice} opacity={0.9} />
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={-170 + i * 12 + (i > 1 ? 280 : 0)} cy={-60 - 25 * ((t * 1.2 + i * 0.27) % 1)} r={7} fill="#FFFFFF" opacity={0.7 * boil} />)}
    <Steam x={-120} y={-440} w={240} h={190} t={t} n={6} o={boil} />
    <rect x={-210} y={6} width={420} height={18} rx={8} fill={K.hot} opacity={0.8} />
  </g>
);
