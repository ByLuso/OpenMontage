// Dibujos SVG del episodio «Cómo tritura una batidora de vaso». Coordenadas absolutas de 1080×1920. Aparato genérico, sin marcas.
// Colores: naranja = motor, cian = flujo/remolino, amarillo = lo importante, rojo = peligro/descartado.
import React from "react";
import { K, FONT, clamp01 } from "./kit2d/Kit";

export const C = { case1: "#2B4A72", case2: "#3E6AA0", case3: "#9FB3CC", ink: "#06101F", inner: "#0B1A30", metal: "#6B7C93", paper: "#E8EEF5", smooth: "#F0728A", chunk: "#FFE9A8" };

export const Flow: React.FC<{ d: string; t: number; color?: string; w?: number; o?: number; speed?: number; dash?: string }> = ({ d, t, color = K.cold, w = 10, o = 1, speed = 160, dash = "22 18" }) => o <= 0.01 ? null : (
  <g opacity={o}>
    <path d={d} fill="none" stroke={color} strokeOpacity={0.22} strokeWidth={w + 8} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} strokeDashoffset={-t * speed} />
  </g>
);

/** Cuchillas en corte lateral (origen = centro del buje): un ala inclinada hacia arriba y otra hacia abajo. spin 0-1 las hace girar (se «aplastan» al girar). */
export const Blades: React.FC<{ x: number; y: number; s?: number; t: number; spin?: number; hi?: boolean; o?: number }> = ({ x, y, s = 1, t, spin = 1, hi = false, o = 1 }) => {
  const k = spin > 0.02 ? Math.abs(Math.cos(t * 34)) * 0.75 + 0.25 : 1;
  const col = hi ? K.flow : C.case3;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={o} style={hi ? { filter: `drop-shadow(0 0 12px ${K.flow})` } : undefined}>
      <g transform={`scale(${k},1)`}>
        <path d="M0,-6 L-100,-44 L-100,-22 L0,10 Z" fill={col} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
        <path d="M0,-6 L100,30 L100,8 L0,10 Z" fill={col} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
        <path d="M0,-2 L-70,30 L-70,52 L0,14 Z" fill={col} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" opacity={0.9} />
        <path d="M0,-2 L70,-40 L70,-62 L0,14 Z" fill={col} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" opacity={0.9} />
      </g>
      <rect x={-18} y={-14} width={36} height={40} rx={8} fill={C.case2} stroke={C.ink} strokeWidth={4} />
    </g>
  );
};

/**
 * Batidora de vaso en corte. Origen (cx, cy) = centro del vaso; vaso de -300 a 240 de alto, ancho ±190 arriba y ±130 abajo; base debajo.
 * vortex: remolino (superficie hundida + espirales); chunks: trozos que bajan; ridges: aristas en las paredes; hiBlades / hiMotor: resalta;
 * spin: giro de las cuchillas; air: hueco de aire alrededor de las cuchillas; lid: tapa.
 */
export const Blender: React.FC<{ cx?: number; cy?: number; s?: number; t: number; vortex?: number; chunks?: number; ridges?: number; hiBlades?: boolean; hiMotor?: number; spin?: number; air?: number; o?: number }> =
  ({ cx = 540, cy = 740, s = 0.95, t, vortex = 0, chunks = 1, ridges = 0, hiBlades = false, hiMotor = 0, spin = 1, air = 0, o = 1 }) => {
    const top = -300, bot = 240, lv = -150; const dip = vortex * 150;
    const jar = `M-190,${top} L190,${top} L130,${bot} L-130,${bot} Z`;
    const surf = `M-176,${lv} Q-90,${lv} 0,${lv + dip} Q90,${lv} 176,${lv}`;
    return (
      <g transform={`translate(${cx},${cy}) scale(${s})`} opacity={o}>
        {/* base con motor */}
        <rect x={-210} y={bot} width={420} height={150} rx={36} fill={C.case1} stroke={hiMotor > 0.05 ? K.hot : C.ink} strokeWidth={hiMotor > 0.05 ? 10 : 8}
          style={hiMotor > 0.05 ? { filter: `drop-shadow(0 0 ${18 * hiMotor}px ${K.hot})` } : undefined} />
        <circle cx={0} cy={bot + 75} r={34} fill={hiMotor > 0.05 ? K.hot : C.metal} />
        {/* vaso */}
        <path d={jar} fill="rgba(255,255,255,0.07)" stroke={C.case3} strokeWidth={8} strokeLinejoin="round" />
        <clipPath id="bjar"><path d={jar} /></clipPath>
        <g clipPath="url(#bjar)">
          <path d={`${surf} L130,${bot} L-130,${bot} Z`} fill={C.smooth} opacity={0.92} />
          {/* hueco de aire alrededor de las cuchillas */}
          {air > 0.02 && <ellipse cx={0} cy={bot - 40} rx={120 * air} ry={90 * air} fill={C.inner} opacity={0.95} />}
          {/* espirales del remolino */}
          {vortex > 0.02 && [-1, 1].map((k) => (
            <Flow key={k} d={`M${k * 150},${lv + 20} Q${k * 160},${bot - 100} ${k * 40},${bot - 30}`} t={t} w={8} o={vortex * 0.9} speed={260} />
          ))}
          {vortex > 0.02 && [-1, 1].map((k) => (
            <Flow key={`b${k}`} d={`M${k * 90},${lv + dip * 0.5} Q${k * 100},${bot - 120} ${k * 22},${bot - 50}`} t={t + 0.3} w={6} o={vortex * 0.9} speed={320} />
          ))}
          {/* trozos: orbitan y bajan por el remolino */}
          {chunks > 0.02 && Array.from({ length: 8 }).map((_, i) => {
            const ph = vortex > 0.3 ? ((t * 0.35 + i / 8) % 1) : ((i * 0.37) % 1) * 0.5 + 0.1;
            const yy = lv + 30 + ph * (bot - lv - 100);
            const rr = (vortex > 0.3 ? 150 * (1 - ph) + 20 : 60 + (i % 3) * 40);
            const ang = t * (vortex > 0.3 ? 5 : 2.5) + i * 1.3;
            const xx = Math.cos(ang) * rr * (0.6 + 0.4 * Math.sin(i));
            if (air > 0.02 && Math.abs(xx) < 120 * air && yy > bot - 120) return null;
            return <rect key={i} x={xx - 12} y={yy - 12} width={24} height={24} rx={6} fill={C.chunk} stroke={C.ink} strokeWidth={3} opacity={chunks} transform={`rotate(${i * 25 + t * 80} ${xx} ${yy})`} />;
          })}
        </g>
        {/* aristas del vaso */}
        {ridges > 0.02 && [[-168, -90], [168, 40]].map(([x, y], i) => (
          <path key={i} d={`M${x},${y} L${x + (x > 0 ? -50 : 50) * ridges},${y + 20} L${x},${y + 150}`} fill={K.flow} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
        ))}
        <path d={jar} fill="none" stroke={C.case3} strokeWidth={8} strokeLinejoin="round" />
        {/* cuchillas */}
        <Blades x={0} y={bot - 36} s={0.9} t={t} spin={spin} hi={hiBlades} />
        <rect x={-130} y={bot - 6} width={260} height={16} rx={6} fill={C.case3} stroke={C.ink} strokeWidth={4} />
        {/* tapa */}
        <rect x={-200} y={top - 34} width={400} height={36} rx={14} fill={C.case2} stroke={C.ink} strokeWidth={6} />
      </g>
    );
  };

/** Cuadrante de revoluciones por minuto. p 0-1 mueve la aguja; muestra los dos extremos. */
export const Dial: React.FC<{ cx?: number; cy?: number; r?: number; p: number; o?: number }> = ({ cx = 540, cy = 760, r = 250, p, o = 1 }) => {
  const a0 = -210, a1 = 30; const ang = a0 + (a1 - a0) * p;
  const pt = (a: number, rr: number) => `${cx + Math.cos((a * Math.PI) / 180) * rr},${cy + Math.sin((a * Math.PI) / 180) * rr}`;
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={r + 20} fill={C.case1} stroke={C.ink} strokeWidth={8} />
      <circle cx={cx} cy={cy} r={r} fill={C.inner} stroke={C.case3} strokeWidth={6} />
      <path d={`M${pt(a0, r - 24)} A${r - 24},${r - 24} 0 ${(a1 - a0) * p > 180 ? 1 : 0} 1 ${pt(ang, r - 24)}`} fill="none" stroke={K.hot} strokeWidth={22} strokeLinecap="round" opacity={0.85} />
      {Array.from({ length: 13 }).map((_, i) => <line key={i} x1={pt(a0 + ((a1 - a0) * i) / 12, r - 56).split(",")[0]} y1={pt(a0 + ((a1 - a0) * i) / 12, r - 56).split(",")[1]} x2={pt(a0 + ((a1 - a0) * i) / 12, r - 76).split(",")[0]} y2={pt(a0 + ((a1 - a0) * i) / 12, r - 76).split(",")[1]} stroke={C.case3} strokeWidth={6} />)}
      <line x1={cx} y1={cy} x2={pt(ang, r - 70).split(",")[0]} y2={pt(ang, r - 70).split(",")[1]} stroke={K.flow} strokeWidth={14} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={22} fill={K.flow} stroke={C.ink} strokeWidth={5} />
    </g>
  );
};

/** Vaso visto desde arriba: liso (todo gira en capas) o con aristas (las rompen). */
export const JarTop: React.FC<{ cx?: number; cy?: number; r?: number; t: number; ridged?: number; o?: number }> = ({ cx = 540, cy = 740, r = 270, t, ridged = 0, o = 1 }) => {
  const rot = t * 140;
  return (
    <g transform={`translate(${cx},${cy})`} opacity={o}>
      <circle r={r + 14} fill="none" stroke={C.case3} strokeWidth={14} />
      <circle r={r} fill={C.smooth} opacity={0.9} />
      {/* trozos que giran en capas (o desordenados con aristas) */}
      {[0.35, 0.6, 0.85].map((k, ring) => (
        <g key={ring} transform={`rotate(${rot * (1.2 - k * 0.6) * (ridged > 0.5 ? 0.35 : 1)})`}>
          {Array.from({ length: 4 + ring * 2 }).map((_, i) => {
            const a = (i / (4 + ring * 2)) * Math.PI * 2; const jit = ridged * ((i * 53 + ring * 17) % 40 - 20);
            return <rect key={i} x={Math.cos(a) * r * k - 14 + jit} y={Math.sin(a) * r * k - 14 - jit} width={28} height={28} rx={7} fill={C.chunk} stroke={C.ink} strokeWidth={3} />;
          })}
        </g>
      ))}
      {/* flechas de giro */}
      {ridged < 0.5 && [0.45, 0.75].map((k, i) => <circle key={i} r={r * k} fill="none" stroke={K.cold} strokeWidth={8} strokeDasharray="60 40" strokeDashoffset={-t * 200} strokeLinecap="round" />)}
      {/* aristas */}
      {ridged > 0.02 && [0, 120, 240].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d={`M${-34},${-r} L0,${-r + 70 * ridged} L34,${-r} Z`} fill={K.flow} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
          <path d={`M0,${-r + 80 * ridged} Q60,${-r + 130} 40,${-r + 200}`} fill="none" stroke={K.cold} strokeWidth={7} strokeDasharray="14 12" strokeDashoffset={-t * 120} strokeLinecap="round" opacity={ridged} />
        </g>
      ))}
      <circle r={26} fill={C.case3} stroke={C.ink} strokeWidth={5} />
    </g>
  );
};

/** Documento de patente con un mezclador de bebidas (vaso sobre motor, aspa en el fondo). */
export const PatentDoc: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <rect x={-230} y={-300} width={460} height={600} rx={18} fill={C.paper} stroke={C.ink} strokeWidth={6} />
    <text x={0} y={-235} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill={C.ink}>PATENTE</text>
    {[-195, -170].map((yy) => <rect key={yy} x={-170} y={yy} width={340} height={10} rx={5} fill={C.case3} />)}
    <g stroke={C.case1} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M-70,-130 L70,-130 L48,40 L-48,40 Z" />
      <rect x={-80} y={40} width={160} height={70} rx={10} />
      <path d="M-30,24 L30,12 M-30,12 L30,24" />
      <path d="M0,40 L0,70" />
    </g>
    {[140, 170, 200].map((yy, i) => <rect key={yy} x={-190} y={yy} width={i === 2 ? 200 : 340} height={10} rx={5} fill={C.case3} />)}
  </g>
);

/** Vaso de batido (leche y malta) con pajita. */
export const Shake: React.FC<{ x: number; y: number; s?: number; t: number; o?: number }> = ({ x, y, s = 1, t, o = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <path d="M-110,-150 L110,-150 L84,190 L-84,190 Z" fill="rgba(255,255,255,0.1)" stroke={C.case3} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-100,-90 L100,-90 L80,184 L-80,184 Z" fill="#EBD8B5" />
    <path d="M-108,-150 Q-60,-210 0,-190 Q70,-215 108,-150 Z" fill={K.white} stroke={C.ink} strokeWidth={4} />
    <path d="M30,-190 L70,-290" stroke={K.warn} strokeWidth={14} strokeLinecap="round" />
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={-40 + i * 28} cy={150 - ((t * 40 + i * 31) % 200)} r={5} fill={K.white} opacity={0.7} />)}
  </g>
);

export const Cross: React.FC<{ x: number; y: number; s?: number; p: number }> = ({ x, y, s = 1, p }) => p <= 0.02 ? null : (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={p} stroke={K.warn} strokeWidth={22} strokeLinecap="round">
    <line x1={-60} y1={-60} x2={60} y2={60} /><line x1={60} y1={-60} x2={-60} y2={60} />
  </g>
);
