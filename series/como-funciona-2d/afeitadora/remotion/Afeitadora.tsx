// Dibujos SVG del episodio «Cómo funciona la afeitadora eléctrica». Coordenadas absolutas de 1080×1920. Aparato genérico, sin marcas.
// Colores: naranja = motor/energía, cian = lámina/aire, amarillo = lo importante (corte), rojo = peligro/descartado.
import React from "react";
import { K, FONT, clamp01 } from "./kit2d/Kit";

export const C = { case1: "#2B4A72", case2: "#3E6AA0", case3: "#9FB3CC", ink: "#06101F", inner: "#0B1A30", metal: "#6B7C93", paper: "#E8EEF5", skin: "#E0A87F", skinD: "#B97F58", hair: "#3B2A22" };

export const HOLES = [-220, -110, 0, 110, 220];

/**
 * Corte lateral de la cabeza de una afeitadora de lámina. (cx, cy) = centro de la lámina; ancho ±300.
 * osc: amplitud del vaivén de las cuchillas; grow: pelos que crecen; cut: pelos cortados a ras de la lámina (0-1);
 * hl: resalta (lámina | cuchilla | piel | hueco); plates: segunda placa con aberturas en lugar de cuchillas (patente de 1928); body: carcasa arriba.
 */
export const FoilCut: React.FC<{ cx?: number; cy?: number; s?: number; t: number; osc?: number; grow?: number; cut?: number; hl?: "foil" | "blade" | "skin" | "gap" | ""; plates?: boolean; body?: number; o?: number }> =
  ({ cx = 540, cy = 700, s = 1, t, osc = 0, grow = 1, cut = 0, hl = "", plates = false, body = 1, o = 1 }) => {
    const off = osc * 45 * Math.sin(t * 16);
    const glow = (on: boolean, col: string) => on ? { filter: `drop-shadow(0 0 14px ${col})` } : undefined;
    return (
      <g transform={`translate(${cx},${cy}) scale(${s})`} opacity={o}>
        {/* carcasa y motor arriba */}
        {body > 0.02 && (
          <g opacity={body}>
            <rect x={-330} y={-330} width={660} height={230} rx={50} fill={C.case2} stroke={C.ink} strokeWidth={8} />
            <rect x={-250} y={-290} width={500} height={50} rx={25} fill={K.white} opacity={0.12} />
            <rect x={-60} y={-190} width={120} height={90} rx={14} fill={C.case1} stroke={C.case3} strokeWidth={5} />
          </g>
        )}
        {/* barra que mueve las cuchillas */}
        <rect x={-300 + off} y={-110} width={600} height={30} rx={10} fill={C.case1} stroke={hl === "blade" ? K.flow : C.case3} strokeWidth={5} style={glow(hl === "blade", K.flow)} />
        {/* cuchillas (o segunda placa) sobre la lámina */}
        {HOLES.map((x) => plates ? (
          <rect key={x} x={x - 30 + off} y={-84} width={60} height={72} rx={8} fill={C.case3} stroke={C.ink} strokeWidth={4} />
        ) : (
          <path key={x} d={`M${x - 36 + off},-80 L${x + 36 + off},-80 L${x + 28 + off},-12 L${x - 28 + off},-12 Z`} fill={C.case3} stroke={hl === "blade" ? K.flow : C.ink} strokeWidth={hl === "blade" ? 6 : 4} style={glow(hl === "blade", K.flow)} />
        ))}
        {/* pelos: salen de la piel, pasan por los agujeros y asoman sobre la lámina */}
        {HOLES.map((x, i) => {
          const g = clamp01(grow * 1.4 - i * 0.08);
          const top = 44 - g * 140 + cut * g * (140 - 40 - 26);
          return <g key={x}>
            <line x1={x} y1={44} x2={x + 4} y2={top} stroke={C.hair} strokeWidth={9} strokeLinecap="round" />
            {cut > 0.5 && <line x1={x + 20 + (cut - 0.5) * 80} y1={-40 + (cut - 0.5) * 120} x2={x + 38 + (cut - 0.5) * 80} y2={-30 + (cut - 0.5) * 120} stroke={C.hair} strokeWidth={7} strokeLinecap="round" opacity={1 - clamp01((cut - 0.5) * 2)} />}
          </g>;
        })}
        {/* lámina con agujeros */}
        <g style={glow(hl === "foil", K.cold)}>
          {[-300, ...HOLES.map((h) => h + 30)].map((x0, i) => {
            const x1 = i < HOLES.length ? HOLES[i] - 30 : 300;
            return <rect key={i} x={x0} y={-10} width={Math.max(0, x1 - x0)} height={22} rx={5} fill={hl === "foil" ? K.cold : C.metal} stroke={C.ink} strokeWidth={4} />;
          })}
        </g>
        {/* piel */}
        <g style={glow(hl === "skin", K.hot)}>
          <rect x={-330} y={44} width={660} height={150} rx={30} fill={C.skin} stroke={C.ink} strokeWidth={6} />
          <rect x={-330} y={44} width={660} height={16} fill={C.skinD} opacity={0.6} />
        </g>
        {hl === "gap" && (
          <g>
            <line x1={320} y1={-12} x2={320} y2={44} stroke={K.flow} strokeWidth={6} />
            <line x1={300} y1={-12} x2={340} y2={-12} stroke={K.flow} strokeWidth={6} />
            <line x1={300} y1={44} x2={340} y2={44} stroke={K.flow} strokeWidth={6} />
          </g>
        )}
      </g>
    );
  };

/** Afeitadora de frente: mango y cabezal con lámina agujereada (vista exterior). */
export const Shaver: React.FC<{ cx?: number; cy?: number; s?: number; t: number; on?: number; glow?: number; o?: number }> = ({ cx = 540, cy = 760, s = 1, t, on = 0, glow = 0, o = 1 }) => (
  <g transform={`translate(${cx},${cy}) scale(${s}) rotate(${on * 1.2 * Math.sin(t * 40)})`} opacity={o}>
    <rect x={-120} y={-100} width={240} height={470} rx={90} fill={C.case2} stroke={C.ink} strokeWidth={8} />
    <rect x={-70} y={140} width={140} height={150} rx={30} fill={C.case1} />
    <circle cx={0} cy={200} r={26} fill={on > 0.1 ? K.flow : C.metal} style={on > 0.1 ? { filter: `drop-shadow(0 0 12px ${K.flow})` } : undefined} />
    <rect x={-200} y={-250} width={400} height={170} rx={40} fill={C.case1} stroke={C.ink} strokeWidth={8} />
    <rect x={-170} y={-236} width={340} height={104} rx={22} fill={glow > 0.05 ? K.cold : C.metal} stroke={C.ink} strokeWidth={5} style={glow > 0.05 ? { filter: `drop-shadow(0 0 ${18 * glow}px ${K.cold})` } : undefined} />
    {[-130, -65, 0, 65, 130].map((x) => [-210, -170].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={14} fill={C.inner} />))}
  </g>
);

/** Vista de arriba de la lámina: plancha con agujeros y marcas de grosor. */
export const FoilTop: React.FC<{ cx?: number; cy?: number; s?: number; o?: number; hi?: number }> = ({ cx = 540, cy = 700, s = 1, o = 1, hi = 0 }) => (
  <g transform={`translate(${cx},${cy}) scale(${s})`} opacity={o}>
    <rect x={-340} y={-170} width={680} height={340} rx={40} fill={hi > 0.05 ? K.cold : C.metal} stroke={C.ink} strokeWidth={8} opacity={0.95} />
    {Array.from({ length: 4 }).map((_, r) => Array.from({ length: 9 }).map((__, c) => (
      <circle key={`${r}-${c}`} cx={-280 + c * 70 + (r % 2) * 35} cy={-110 + r * 72} r={20} fill={C.inner} stroke={C.ink} strokeWidth={3} />
    )))}
    <rect x={-300} y={-150} width={600} height={20} rx={10} fill={K.white} opacity={0.18} />
  </g>
);

/** Motor con excéntrica: gira el disco y la biela mueve el carro de las cuchillas de lado a lado. */
export const MotorDrive: React.FC<{ cx?: number; cy?: number; s?: number; t: number; spin?: number; o?: number }> = ({ cx = 540, cy = 640, s = 1, t, spin = 1, o = 1 }) => {
  const a = t * 16 * spin; const px = Math.cos(a) * 60; const py = Math.sin(a) * 60;
  const carX = 120 + px * 1.0 + 80;
  return (
    <g transform={`translate(${cx},${cy}) scale(${s})`} opacity={o}>
      <rect x={-330} y={-130} width={260} height={260} rx={40} fill={C.case1} stroke={spin > 0.3 ? K.hot : C.case3} strokeWidth={8} style={spin > 0.3 ? { filter: `drop-shadow(0 0 16px ${K.hot})` } : undefined} />
      <text x={-200} y={-150} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={0} fill={C.ink} />
      <circle cx={-200} cy={0} r={90} fill={C.inner} stroke={C.case3} strokeWidth={6} />
      <circle cx={-200} cy={0} r={22} fill={C.case3} />
      <circle cx={-200 + px} cy={py} r={20} fill={K.hot} stroke={C.ink} strokeWidth={4} />
      <line x1={-200 + px} y1={py} x2={carX - 40 - 70} y2={0} stroke={C.case3} strokeWidth={12} strokeLinecap="round" />
      <rect x={carX - 110} y={-40} width={220} height={80} rx={16} fill={C.case3} stroke={K.flow} strokeWidth={6} />
      {[-60, 0, 60].map((x) => <path key={x} d={`M${carX + x - 18},40 L${carX + x + 18},40 L${carX + x},80 Z`} fill={C.case3} stroke={C.ink} strokeWidth={4} />)}
      <line x1={-30} y1={110} x2={360} y2={110} stroke={C.case3} strokeWidth={5} strokeDasharray="10 10" />
    </g>
  );
};

/** Cabezales giratorios: tres círculos con cuchillas que giran por debajo. */
export const RotaryHeads: React.FC<{ cx?: number; cy?: number; s?: number; t: number; spin?: number; o?: number }> = ({ cx = 540, cy = 700, s = 1, t, spin = 1, o = 1 }) => (
  <g transform={`translate(${cx},${cy}) scale(${s})`} opacity={o}>
    <rect x={-330} y={-250} width={660} height={500} rx={80} fill={C.case1} stroke={C.ink} strokeWidth={8} />
    {[[-150, -70], [150, -70], [0, 100]].map(([x, y], i) => (
      <g key={i} transform={`translate(${x},${y})`}>
        <circle r={115} fill={C.metal} stroke={C.ink} strokeWidth={6} />
        <circle r={96} fill={C.inner} />
        <g transform={`rotate(${t * 700 * spin + i * 40})`}>
          {[0, 120, 240].map((a) => <rect key={a} x={-14} y={-92} width={28} height={92} rx={6} fill={C.case3} stroke={K.flow} strokeWidth={3} transform={`rotate(${a})`} />)}
        </g>
        <circle r={18} fill={C.case2} />
        {[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 104} cy={Math.sin((a * Math.PI) / 180) * 104} r={7} fill={C.ink} />)}
      </g>
    ))}
  </g>
);

/** Documento de patente con una máquina de dos placas con aberturas y motor. */
export const PatentDoc: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <rect x={-230} y={-300} width={460} height={600} rx={18} fill={C.paper} stroke={C.ink} strokeWidth={6} />
    <text x={0} y={-235} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill={C.ink}>PATENTE</text>
    {[-195, -170].map((yy) => <rect key={yy} x={-170} y={yy} width={340} height={10} rx={5} fill={C.case3} />)}
    <g stroke={C.case1} strokeWidth={6} fill="none" strokeLinecap="round">
      <rect x={-170} y={-110} width={110} height={120} rx={16} />
      <circle cx={-115} cy={-50} r={26} />
      <path d="M-60,-50 L20,-50" />
      <rect x={20} y={-90} width={150} height={26} rx={6} />
      <rect x={20} y={-50} width={150} height={26} rx={6} />
      {[50, 100, 140].map((xx) => <line key={xx} x1={xx} y1={-90} x2={xx} y2={-24} strokeDasharray="6 6" />)}
    </g>
    {[60, 90, 120, 150].map((yy) => <rect key={yy} x={-190} y={yy} width={yy % 60 ? 300 : 380} height={10} rx={5} fill={C.case3} />)}
  </g>
);

/** Tijeras (dos hojas que se cierran con p 0-1). */
export const Scissors: React.FC<{ x: number; y: number; p: number; s?: number; o?: number }> = ({ x, y, p, s = 1, o = 1 }) => o <= 0.01 ? null : (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <g transform={`rotate(${-18 + 14 * p})`}><path d="M0,0 L180,-14 L180,6 Z" fill={C.case3} stroke={C.ink} strokeWidth={4} /><circle cx={-50} cy={-18} r={30} fill="none" stroke={K.flow} strokeWidth={10} /></g>
    <g transform={`rotate(${18 - 14 * p})`}><path d="M0,0 L180,14 L180,-6 Z" fill={C.case3} stroke={C.ink} strokeWidth={4} /><circle cx={-50} cy={18} r={30} fill="none" stroke={K.flow} strokeWidth={10} /></g>
  </g>
);

/** Cruz roja de «descartado». */
export const Cross: React.FC<{ x: number; y: number; s?: number; p: number }> = ({ x, y, s = 1, p }) => p <= 0.02 ? null : (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={p} stroke={K.warn} strokeWidth={22} strokeLinecap="round">
    <line x1={-60} y1={-60} x2={60} y2={60} /><line x1={60} y1={-60} x2={-60} y2={60} />
  </g>
);
