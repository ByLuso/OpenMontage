// Episodio 178 · Cómo esteriliza el hospital el instrumental: el autoclave (ESPECIAL HOSPITAL). Sin marcas.
// Cada beat es una <Scene> con su dibujo y 1-3 etiquetas. Cambios atados a palabras con Wd(beat, "palabra").
// Nada de texto en y > 1150 (subtítulos) ni x > 940 entre y 900-1420 (botones de TikTok). Sin consejos médicos.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Bg, Scene, Chip, Label, HookTitle, Watermark, Captions, Outro, SafeZones, Timing, K, ramp, span, useTiming } from "./kit2d/Kit";
import { C, Chamber, Steam, Instr, Thermo, Kettle, Tape, Pot } from "./Autoclave";

export const COMP_ID = "Autoclave";
export const HOOK = "Una olla exprés gigante"; // = meta.portada (≤5 palabras, la última va en amarillo)
export type Props = { timing: Timing; debug?: boolean };

const SVG: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>{children}</svg>
);

export const Episode: React.FC<Props> = ({ timing, debug = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { Wd, scene, outroStart } = useTiming(timing);
  const sc = (i: number) => ({ t, a: scene(i)[0], b: scene(i)[1] });
  const S = (i: number) => scene(i)[0];
  const E = (i: number) => scene(i)[1];
  const chip = (i: number) => span(t, S(i), E(i));
  const dim = (x: number) => 0.3 + 0.7 * x;
  const sp = (i: number, w: string, end?: number) => span(t, Wd(i, w), end ?? E(i));
  const on = (i: number, w: string, d = 0.4) => ramp(t, Wd(i, w), Wd(i, w) + d);
  const pulse = 0.5 + 0.5 * Math.sin(t * 4);

  const b1door = on(1, "olla", 0.7);
  const b2g = on(2, "presión", 1.0);
  const b4air = 1 - on(4, "saca", 1.4);
  const b5g = on(5, "presión", 1.0);
  const b5th = on(5, "hierve", 1.6);
  const b6 = on(6, "condensa", 0.8);
  const b7a = on(7, "quince", 2.0);
  const b7b = on(7, "tres", 0.8);
  const b8 = on(8, "cambian", 1.0);

  return (
    <AbsoluteFill>
      <Bg />
      {/* 1 · gancho: la cámara GRANDE desde el fotograma 0; con «olla» se abre la puerta y sale vapor */}
      <Scene {...sc(1)}>
        <SVG>
          <g transform="translate(540 790) scale(1.15)"><Chamber t={t} door={b1door} steam={0.25 + 0.75 * b1door} gauge={0.2 + 0.4 * b1door} /></g>
        </SVG>
      </Scene>

      {/* 2 · la promesa: cámara cerrada con vapor que sube de presión */}
      <Scene {...sc(2)}>
        <SVG>
          <g transform="translate(540 790) scale(1.1)"><Chamber t={t} steam={dim(on(2, "vapor"))} gauge={0.15 + 0.6 * b2g} /></g>
        </SVG>
        <Chip text="Una olla exprés gigante" o={chip(2)} />
        <Label x={540} y={1040} text="vapor a presión" color={K.white} size={46} box o={dim(sp(2, "vapor"))} />
        <Label x={540} y={1110} text="esteriliza el instrumental" color={K.flow} size={42} box o={dim(sp(2, "esteriliza"))} />
      </Scene>

      {/* 3 · idea clave: más presión, el agua hierve más caliente */}
      <Scene {...sc(3)}>
        <SVG>
          <g transform="translate(260 900)"><Kettle t={t} /></g>
          <g transform="translate(750 780) scale(0.5)"><Chamber t={t} steam={dim(on(3, "caliente"))} gauge={0.7} hot={0} /></g>
          <path d="M 400 700 L 500 700" stroke={K.flow} strokeWidth={8} strokeLinecap="round" opacity={dim(on(3, "presión"))} markerEnd="" />
          <polygon points="500,680 535,700 500,720" fill={K.flow} opacity={dim(on(3, "presión"))} />
        </SVG>
        <Chip text="La idea clave" o={chip(3)} />
        <Label x={260} y={1000} text="abierta: 100 °C" color={K.cold} size={38} o={dim(sp(3, "hierve"))} />
        <Label x={730} y={1000} text="cerrada: más caliente" color={K.hot} size={38} o={dim(sp(3, "caliente"))} />
      </Scene>

      {/* 4 · primero: una bomba saca el aire (puntos azules) */}
      <Scene {...sc(4)}>
        <SVG>
          <g transform="translate(600 780)"><Chamber t={t} air={Math.max(0, b4air) * dim(on(4, "aire", 0.2))} steam={0.0} gauge={0.05} /></g>
          <line x1={250} y1={760} x2={200} y2={760} stroke={C.case3} strokeWidth={12} />
          <g transform={`translate(145 760) rotate(${t * 200})`}>
            <circle r={58} fill={C.case1} stroke={C.case3} strokeWidth={6} />
            <line x1={-40} y1={0} x2={40} y2={0} stroke={K.cold} strokeWidth={8} /><line x1={0} y1={-40} x2={0} y2={40} stroke={K.cold} strokeWidth={8} />
          </g>
        </SVG>
        <Chip text="1 · Sacan el aire" o={chip(4)} />
        <Label x={160} y={880} text="bomba" color={K.cold} size={40} o={dim(sp(4, "bomba"))} />
        <Label x={540} y={1050} text="el aire estorba" color="#FF8A80" size={44} box o={dim(sp(4, "estorba"))} />
      </Scene>

      {/* 5 · segundo: entra vapor, sube la presión, 121 °C */}
      <Scene {...sc(5)}>
        <SVG>
          <g transform="translate(330 740) scale(0.7)"><Chamber t={t} steam={dim(on(5, "vapor"))} gauge={0.15 + 0.7 * b5g} /></g>
          <g transform="translate(700 1000)"><Thermo h={420} v={0.2 + 0.8 * b5th} marks={[{ at: 0.78, text: "100" }, { at: 1.0, text: "121 °C" }]} /></g>
        </SVG>
        <Chip text="2 · Sube la presión" o={chip(5)} />
        <Label x={330} y={1040} text="+1 bar" color={K.flow} size={46} box o={dim(sp(5, "bar"))} />
      </Scene>

      {/* 6 · tercero: el vapor se condensa y cede calor al metal */}
      <Scene {...sc(6)}>
        <SVG>
          <Steam x={280} y={440} w={520} h={300} t={t} n={14} />
          <g transform="translate(540 820) scale(2.6)"><Instr rot={-6} hot={b6} /></g>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const ph = (t * 0.8 + i / 6) % 1;
            return <circle key={i} cx={330 + i * 78} cy={760 + 130 * ph} r={9} fill={K.cold} opacity={b6 * 0.9 * (1 - ph * 0.5)} />;
          })}
          {[0, 1, 2].map((i) => <polygon key={i} points={`${390 + i * 150},760 ${420 + i * 150},760 ${405 + i * 150},800`} fill={K.hot} opacity={b6 * (0.5 + 0.5 * Math.sin(t * 6 + i))} />)}
        </SVG>
        <Chip text="3 · Cede su calor" o={chip(6)} />
        <Label x={540} y={1030} text="vapor → gotas" color={K.cold} size={44} box o={dim(sp(6, "condensa"))} />
        <Label x={540} y={1100} text="y le cede calor" color={K.hot} size={44} box o={dim(sp(6, "cede"))} />
      </Scene>

      {/* 7 · cuarto: el tiempo según la temperatura */}
      <Scene {...sc(7)}>
        <SVG>
          <rect x={120} y={600} width={780} height={70} rx={14} fill="none" stroke={C.case3} strokeWidth={4} strokeDasharray="10 10" opacity={0.5} />
          <rect x={120} y={600} width={Math.max(8, 780 * 0.75 * b7a)} height={70} rx={14} fill={K.hot} opacity={0.9} />
          <rect x={120} y={820} width={780} height={70} rx={14} fill="none" stroke={C.case3} strokeWidth={4} strokeDasharray="10 10" opacity={0.5} />
          <rect x={120} y={820} width={Math.max(8, 780 * 0.18 * b7b)} height={70} rx={14} fill={K.hot} opacity={0.9} />
        </SVG>
        <Chip text="4 · El tiempo" o={chip(7)} />
        <Label x={380} y={560} text="121 °C · unos 15 min" color={K.white} size={44} o={dim(sp(7, "quince"))} />
        <Label x={380} y={780} text="134 °C · 3-4 min" color={K.white} size={44} o={dim(sp(7, "tres"))} />
      </Scene>

      {/* 8 · cinta indicadora que cambia de color */}
      <Scene {...sc(8)}>
        <SVG>
          <g transform="translate(300 700)"><Tape p={0} w={300} /></g>
          <g transform="translate(750 700)"><Tape p={b8} w={300} /></g>
          <polygon points="470,680 520,700 470,720" fill={K.flow} opacity={dim(b8)} />
          <g transform="translate(540 900)"><Steam x={-60} y={-120} w={120} h={100} t={t} n={4} o={0.8} /></g>
        </SVG>
        <Chip text="Cinta indicadora" o={chip(8)} />
        <Label x={300} y={780} text="antes" color={K.white} size={38} o={dim(sp(8, "sacar"))} />
        <Label x={750} y={780} text="después" color={K.flow} size={38} o={dim(sp(8, "cambian"))} />
        <Label x={540} y={1040} text="solo prueba calor y vapor" color={K.white} size={42} box o={dim(sp(8, "prueban"))} />
      </Scene>

      {/* 9 · curiosidad: 1879, Chamberland */}
      <Scene {...sc(9)}>
        <SVG>
          <g transform="translate(540 820) scale(0.8)"><Chamber t={t} steam={0.5} gauge={0.5 + 0.1 * Math.sin(t)} /></g>
        </SVG>
        <Chip text="Curiosidad" o={chip(9)} />
        <Label x={540} y={470} text="1879" color={K.flow} size={96} o={dim(sp(9, "1879"))} />
        <Label x={540} y={1050} text="Charles Chamberland" color={K.white} size={46} box o={dim(sp(9, "Charles"))} />
      </Scene>

      {/* 10 · otra: la olla exprés, 1679 */}
      <Scene {...sc(10)}>
        <SVG>
          <g transform="translate(340 940)"><Pot t={t} /></g>
          <g transform="translate(760 800) scale(0.4)"><Chamber t={t} steam={0.5} gauge={0.6} /></g>
          <line x1={500} y1={800} x2={600} y2={800} stroke={K.flow} strokeWidth={7} strokeDasharray="4 12" opacity={dim(on(10, "misma"))} />
        </SVG>
        <Chip text="Otra curiosidad" o={chip(10)} />
        <Label x={340} y={1020} text="olla exprés" color={K.white} size={40} o={dim(sp(10, "olla"))} />
        <Label x={540} y={520} text="1679" color={K.flow} size={80} o={dim(sp(10, "1679"))} />
        <Label x={540} y={1090} text="la misma idea" color={K.flow} size={44} box o={dim(sp(10, "misma"))} />
      </Scene>

      {/* 11 · cierre */}
      <Scene {...sc(11)}>
        <SVG>
          <g transform="translate(540 780) scale(1.0)"><Chamber t={t} steam={0.9} gauge={0.75} door={0} /></g>
        </SVG>
        <Chip text="En resumen" o={chip(11)} />
        <Label x={190} y={1060} text="sin aire" color={K.cold} size={40} box o={dim(sp(11, "aire"))} />
        <Label x={540} y={1060} text="presión" color={K.flow} size={40} box o={dim(sp(11, "presión"))} />
        <Label x={860} y={1060} text="vapor" color={K.white} size={40} box o={dim(sp(11, "vapor"))} />
      </Scene>

      <HookTitle t={t} text={HOOK} />
      <Captions words={timing.words} t={t} />
      <Outro question="Sígueme" sub="y el próximo aparato lo eliges tú" frame={frame} start={Math.round(outroStart * fps)} />
      <Watermark t={t} outro={outroStart} />
      {debug && <SafeZones />}
    </AbsoluteFill>
  );
};
