// Dibujos SVG planos del episodio «Cómo funciona el autoclave» (ESPECIAL HOSPITAL). Sin marcas, sin personas.
// Código de color: naranja = calor, cian = frío/aire, amarillo = lo importante, blanco = vapor, rojo = error.
import React from "react";
import { K, FONT } from "./kit2d/Kit";

export const C = { case1: "#2B4A72", case2: "#3E6AA0", case3: "#9FB3CC", dark: "#0B1A30", steel: "#C9D6E6", air: "#7FA6D6" };

/** Vapor: bocanadas que suben dentro de la caja (x,y = esquina sup. izq.). */
export const Steam: React.FC<{ x: number; y: number; w: number; h: number; t: number; n?: number; o?: number }> = ({ x, y, w, h, t, n = 12, o = 1 }) => (
  <g opacity={o}>
    {Array.from({ length: n }).map((_, i) => {
      const ph = (t * 0.3 + i / n) % 1;
      const cx = x + w * ((i * 0.618) % 1) + 10 * Math.sin(t * 2 + i);
      return <circle key={i} cx={cx} cy={y + h - ph * h} r={10 + 20 * ph} fill="#FFFFFF" opacity={0.5 * Math.sin(Math.PI * ph)} />;
    })}
  </g>
);

/** Pinzas / instrumental sencillo (origen en el centro). */
export const Instr: React.FC<{ rot?: number; s?: number; hot?: number }> = ({ rot = 0, s = 1, hot = 0 }) => (
  <g transform={`rotate(${rot}) scale(${s})`}>
    <line x1={-60} y1={-14} x2={70} y2={8} stroke={hot > 0.5 ? "#FFB27A" : C.steel} strokeWidth={9} strokeLinecap="round" />
    <line x1={-60} y1={14} x2={70} y2={-8} stroke={hot > 0.5 ? "#FFB27A" : C.steel} strokeWidth={9} strokeLinecap="round" />
    <circle cx={-78} cy={-24} r={15} fill="none" stroke={C.steel} strokeWidth={7} />
    <circle cx={-78} cy={24} r={15} fill="none" stroke={C.steel} strokeWidth={7} />
  </g>
);

/** Cámara del autoclave en corte. Origen: centro. Ancho ≈ 700. door: 0 cerrada → 1 abierta. gauge: 0..1. steam: 0..1. air: 0..1. */
export const Chamber: React.FC<{ t: number; door?: number; gauge?: number; steam?: number; air?: number; hot?: number }> = ({ t, door = 0, gauge = 0, steam = 0, air = 0, hot = 0 }) => {
  const ang = -120 + 180 * gauge;
  return (
    <g>
      {/* patas */}
      <rect x={-250} y={190} width={90} height={34} rx={8} fill={C.case1} />
      <rect x={160} y={190} width={90} height={34} rx={8} fill={C.case1} />
      {/* cuerpo */}
      <rect x={-350} y={-190} width={700} height={390} rx={70} fill={C.case2} stroke={C.case3} strokeWidth={6} />
      {/* interior */}
      <rect x={-300} y={-140} width={540} height={290} rx={40} fill={C.dark} stroke={C.case3} strokeWidth={4} />
      <Steam x={-290} y={-135} w={520} h={280} t={t} n={16} o={steam} />
      {/* bandeja + instrumental */}
      <line x1={-270} y1={95} x2={210} y2={95} stroke={C.case3} strokeWidth={6} />
      <g transform="translate(-170 62)"><Instr rot={-8} hot={hot} /></g>
      <g transform="translate(-20 66)"><Instr rot={10} s={0.9} hot={hot} /></g>
      <g transform="translate(130 62)"><Instr rot={-4} hot={hot} /></g>
      {/* aire (puntos azules) */}
      {Array.from({ length: 12 }).map((_, i) => (
        <circle key={i} cx={-250 + ((i * 163) % 480) - 30 * (1 - air) * 0 + 14 * Math.sin(t * 1.5 + i)} cy={-100 + ((i * 71) % 170) + 8 * Math.cos(t * 1.7 + i)} r={9} fill={C.air} opacity={air * 0.9} />
      ))}
      {/* puerta */}
      <g transform={`translate(240 0) scale(${1 - 0.92 * door} 1)`}>
        <rect x={0} y={-150} width={96} height={300} rx={26} fill={C.case1} stroke={C.case3} strokeWidth={5} />
        <circle cx={48} cy={0} r={22} fill="none" stroke={K.flow} strokeWidth={6} opacity={0.9} />
        <line x1={48} y1={-22} x2={48} y2={22} stroke={K.flow} strokeWidth={6} />
      </g>
      {/* manómetro */}
      <circle cx={-215} cy={-190} r={62} fill={C.dark} stroke={C.case3} strokeWidth={6} />
      <path d="M -255 -168 A 52 52 0 1 1 -175 -168" fill="none" stroke={C.case3} strokeWidth={4} strokeDasharray="3 10" />
      <g transform={`translate(-215 -190) rotate(${ang})`}><line x1={0} y1={0} x2={44} y2={0} stroke={gauge > 0.7 ? K.hot : K.flow} strokeWidth={7} strokeLinecap="round" /></g>
      <circle cx={-215} cy={-190} r={9} fill={C.case3} />
    </g>
  );
};

/** Termómetro vertical. Origen: base. h = alto. v: 0..1 nivel. */
export const Thermo: React.FC<{ h?: number; v: number; marks?: { at: number; text: string }[]; color?: string }> = ({ h = 400, v, marks = [], color = K.hot }) => (
  <g>
    <rect x={-18} y={-h} width={36} height={h} rx={18} fill={C.dark} stroke={C.case3} strokeWidth={5} />
    <rect x={-10} y={-h * v} width={20} height={h * v} rx={10} fill={color} />
    <circle cx={0} cy={26} r={38} fill={color} stroke={C.case3} strokeWidth={5} />
    {marks.map((m) => (
      <g key={m.text}>
        <line x1={24} y1={-h * m.at} x2={60} y2={-h * m.at} stroke={C.case3} strokeWidth={4} />
        <text x={70} y={-h * m.at + 12} fontFamily={FONT} fontWeight={900} fontSize={36} fill={K.white}>{m.text}</text>
      </g>
    ))}
  </g>
);

/** Cazo abierto con agua hirviendo (origen: centro de la base). */
export const Kettle: React.FC<{ t: number; o?: number }> = ({ t, o = 1 }) => (
  <g opacity={o}>
    <path d="M -110 -150 L -90 0 L 90 0 L 110 -150 Z" fill={C.case2} stroke={C.case3} strokeWidth={5} />
    <rect x={-100} y={-120} width={200} height={90} fill={K.cold} opacity={0.5} />
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={-60 + i * 40} cy={-60 - 20 * ((t * 1.3 + i * 0.3) % 1)} r={7} fill="#FFFFFF" opacity={0.7} />)}
    <Steam x={-90} y={-330} w={180} h={170} t={t} n={6} />
  </g>
);

/** Cinta indicadora: tira con rayas que pasa de beige a negro (p: 0..1). */
export const Tape: React.FC<{ p: number; w?: number }> = ({ p, w = 300 }) => {
  const c = (i: number) => `rgb(${Math.round(210 - 190 * p)},${Math.round(190 - 170 * p)},${Math.round(140 - 110 * p)})`;
  return (
    <g>
      <rect x={-w / 2} y={-34} width={w} height={68} rx={6} fill="#E8E0CC" stroke={C.case3} strokeWidth={4} />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-w / 2 + 20 + i * (w / 5)} y={-34} width={26} height={68} fill={c(i)} transform="skewX(-20)" />)}
    </g>
  );
};

/** Olla exprés (origen: centro de la base). */
export const Pot: React.FC<{ t: number; o?: number }> = ({ t, o = 1 }) => (
  <g opacity={o}>
    <rect x={-170} y={-190} width={340} height={190} rx={22} fill={C.case2} stroke={C.case3} strokeWidth={6} />
    <path d="M -190 -190 Q 0 -280 190 -190 Z" fill={C.case3} stroke={C.case3} strokeWidth={6} />
    <rect x={170} y={-150} width={110} height={26} rx={12} fill={C.case1} stroke={C.case3} strokeWidth={4} />
    <rect x={-16} y={-300} width={32} height={46} rx={8} fill={C.case1} stroke={K.flow} strokeWidth={4} />
    <Steam x={-60} y={-480} w={120} h={180} t={t} n={6} />
  </g>
);
