// Dibujos SVG planos del episodio «Cómo hace cubitos la máquina de hielo». Sin marcas, sin personas.
// Código de color: naranja = calor, cian = frío/agua/hielo, amarillo = lo importante, blanco = aire/burbujas.
import React from "react";
import { K, FONT } from "./kit2d/Kit";

export const C = { case1: "#2B4A72", case2: "#3E6AA0", case3: "#9FB3CC", dark: "#0B1A30", steel: "#C9D6E6", ice: "#BFEFFF", water: "#35C4F0" };
const N = 5, CW = 100, GAP = 12;
const cx = (i: number) => (i - (N - 1) / 2) * (CW + GAP);

/** Cubito (centro en origen, lado 90). */
export const Cube: React.FC<{ s?: number; o?: number; rot?: number }> = ({ s = 1, o = 1, rot = 0 }) => (
  <g transform={`rotate(${rot}) scale(${s})`} opacity={o}>
    <rect x={-45} y={-45} width={90} height={90} rx={12} fill={C.ice} stroke="#FFFFFF" strokeWidth={4} opacity={0.9} />
    <path d="M -30 -28 L -8 -28 M -30 -28 L -30 -6" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
  </g>
);

/** Molde con 5 huecos, visto en corte. Origen: centro de la cara superior.
 * water 0..1, ice 0..1, loose 0..1 (cubos levantados), cold 0..1 (flechas), heat 0..1 (resistencia), pour 0..1 (chorro). */
export const Mold: React.FC<{ t: number; water?: number; ice?: number; loose?: number; cold?: number; heat?: number; pour?: number; hideCubes?: boolean }> = ({ t, water = 0, ice = 0, loose = 0, cold = 0, heat = 0, pour = 0, hideCubes = false }) => (
  <g>
    {/* chorro de agua */}
    {pour > 0.02 && (
      <g opacity={pour}>
        <rect x={-18} y={-210} width={36} height={22} fill={C.case3} />
        {Array.from({ length: 5 }).map((_, i) => <circle key={i} cx={cx(2) + 0} cy={-185 + ((t * 260 + i * 40) % 200)} r={8} fill={C.water} />)}
      </g>
    )}
    {/* tubo */}
    <rect x={-18} y={-240} width={36} height={34} rx={6} fill={C.case1} stroke={C.case3} strokeWidth={4} opacity={pour > 0.02 ? 1 : 0.5} />
    {/* cuerpo del molde */}
    <rect x={-330} y={0} width={660} height={120} rx={14} fill={C.case2} stroke={C.case3} strokeWidth={5} />
    {Array.from({ length: N }).map((_, i) => (
      <g key={i}>
        <rect x={cx(i) - CW / 2} y={-6} width={CW} height={96} rx={14} fill={C.dark} />
        {water > 0.02 && <rect x={cx(i) - CW / 2 + 4} y={90 - 86 * water} width={CW - 8} height={86 * water} rx={8} fill={C.water} opacity={0.65} />}
        {!hideCubes && ice > 0.02 && <g transform={`translate(${cx(i)} ${42 - 40 * loose})`}><Cube s={0.9 * (0.4 + 0.6 * ice)} o={ice} /></g>}
      </g>
    ))}
    {/* resistencia */}
    <path d={"M -300 150 " + Array.from({ length: 30 }).map((_, i) => `L ${-300 + (i + 1) * 20} ${150 + (i % 2 ? 14 : -14)}`).join(" ")} fill="none" stroke={K.hot} strokeWidth={9} strokeLinecap="round" opacity={0.2 + 0.8 * heat * (0.8 + 0.2 * Math.sin(t * 8))} />
    {/* flechas de frío */}
    {cold > 0.02 && [-240, -80, 80, 240].map((x, i) => {
      const ph = (t * 0.8 + i * 0.25) % 1;
      return <g key={i} opacity={cold * (1 - ph)}><polygon points={`${x - 16},${196 + 40 * ph} ${x + 16},${196 + 40 * ph} ${x},${166 + 40 * ph}`} fill={K.cold} /></g>;
    })}
  </g>
);

/** Termómetro-sensor pequeño con nivel. */
export const Sensor: React.FC<{ v: number; t: number }> = ({ v, t }) => (
  <g>
    <rect x={-16} y={-150} width={32} height={150} rx={16} fill={C.dark} stroke={C.case3} strokeWidth={5} />
    <rect x={-9} y={-150 * v} width={18} height={150 * v} rx={9} fill={K.cold} />
    <circle cx={0} cy={22} r={34} fill={K.cold} stroke={C.case3} strokeWidth={5} />
    <circle cx={0} cy={22} r={34 + 8 * (0.5 + 0.5 * Math.sin(t * 6))} fill="none" stroke={K.flow} strokeWidth={3} opacity={0.6} />
  </g>
);

/** Cajón con hielo y brazo detector. Origen: centro de la base. fill 0..1 nivel de hielo, arm 0 abajo(posado) … el brazo se apoya sobre el hielo. */
export const Bin: React.FC<{ fill: number; t: number; armUp?: number }> = ({ fill, t, armUp = 0 }) => {
  const level = 40 + 150 * fill;
  const ang = (Math.asin(Math.max(-1, Math.min(1, (260 - level) / 420))) * 180) / Math.PI - 40 * armUp;
  return (
    <g>
      <path d="M -260 -230 L -240 0 L 240 0 L 260 -230" fill={C.dark} stroke={C.case3} strokeWidth={6} />
      {/* pila de cubitos */}
      {Array.from({ length: 14 }).map((_, i) => {
        const col = i % 5, row = Math.floor(i / 5);
        const y = -34 - row * 50;
        return -y + 0 < level ? <g key={i} transform={`translate(${-170 + col * 85 + (row % 2) * 30} ${y})`}><Cube s={0.8} rot={(i * 23) % 30 - 15} /></g> : null;
      })}
      {/* brazo */}
      <g transform={`translate(-300 -260) rotate(${ang})`}>
        <line x1={0} y1={0} x2={420} y2={0} stroke={K.flow} strokeWidth={10} strokeLinecap="round" />
        <circle cx={0} cy={0} r={14} fill={C.case3} />
      </g>
    </g>
  );
};

/** Placa fría inclinada con agua que corre y capas de hielo (máquina de bar). Origen: centro de la placa. layers 0..1. */
export const Plate: React.FC<{ t: number; layers?: number; flow?: number }> = ({ t, layers = 0, flow = 1 }) => (
  <g transform="rotate(6)">
    <rect x={-300} y={-30} width={600} height={60} rx={10} fill={C.case2} stroke={K.cold} strokeWidth={6} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={-290} y={30 + i * 22} width={580} height={20} fill={C.ice} opacity={Math.max(0, Math.min(1, layers * 4 - i)) * (0.9 - 0.15 * i)} />)}
    {Array.from({ length: 9 }).map((_, i) => {
      const ph = (t * 0.5 + i / 9) % 1;
      return <rect key={i} x={-280 + ph * 560} y={-44 + (i % 3) * 2} width={46} height={8} rx={4} fill={C.water} opacity={flow * 0.9} />;
    })}
    {/* aire arrastrado */}
    {Array.from({ length: 6 }).map((_, i) => {
      const ph = (t * 0.4 + i / 6) % 1;
      return <circle key={i} cx={-240 + ph * 520} cy={-70 - 14 * Math.sin(ph * 6 + i)} r={6} fill="#FFFFFF" opacity={flow * 0.7 * (1 - ph)} />;
    })}
  </g>
);

/** Cubito grande: transparente (turbio=0) o turbio con burbujas atrapadas. */
export const BigCube: React.FC<{ cloudy?: number; t: number }> = ({ cloudy = 0, t }) => (
  <g>
    <rect x={-170} y={-170} width={340} height={340} rx={36} fill={C.ice} opacity={0.35 + 0.35 * cloudy} stroke="#FFFFFF" strokeWidth={8} />
    <rect x={-170} y={-170} width={340} height={340} rx={36} fill="#FFFFFF" opacity={0.55 * cloudy} />
    <path d="M -120 -110 L -50 -110 M -120 -110 L -120 -40" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" opacity={0.9} />
    {cloudy > 0.02 && Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={-60 + ((i * 53) % 120) + 3 * Math.sin(t * 2 + i)} cy={-70 + ((i * 37) % 140)} r={7 + (i % 3) * 3} fill="#FFFFFF" opacity={cloudy} stroke={C.case3} strokeWidth={2} />)}
  </g>
);

/** Paleta/eje que gira para expulsar (origen: pivote). */
export const Paddle: React.FC<{ ang: number }> = ({ ang }) => (
  <g transform={`rotate(${ang})`}>
    <circle r={24} fill={C.case3} />
    <rect x={-8} y={-200} width={16} height={190} rx={6} fill={C.steel} />
    <rect x={-8} y={10} width={16} height={190} rx={6} fill={C.steel} opacity={0.5} />
  </g>
);
