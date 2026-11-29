// Episodio 179 · Cómo sabe la arrocera que el arroz ya está hecho (sin ordenador). Sin marcas.
// Cada beat es una <Scene> con su dibujo y 1-3 etiquetas. Cambios atados a palabras con Wd(beat, "palabra").
// Nada de texto en y > 1150 (subtítulos) ni x > 940 entre y 900-1420 (botones de TikTok).
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Bg, Scene, Chip, Label, HookTitle, Watermark, Captions, Outro, SafeZones, Timing, K, ramp, span, useTiming } from "./kit2d/Kit";
import { C, Cooker, Thermostat, Graph, CurieGraph, DoublePot } from "./Arrocera";

export const COMP_ID = "Arrocera";
export const HOOK = "La arrocera del imán"; // = meta.portada (≤5 palabras, la última va en amarillo)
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
  const pulse = 0.6 + 0.4 * Math.sin(t * 5);

  const b1lid = on(1, "acaba", 0.8);
  const b2mag = 1 - on(2, "acaba", 0.5);
  const b2sw = on(2, "acaba", 0.9);
  const b3p = 0.55 * on(3, "queda", 3.0);
  const b6p = 0.55 + 0.45 * on(6, "frena", 3.0);
  const b7mag = 1 - on(7, "pierde", 0.6);
  const b7sw = on(7, "suelta", 0.7);
  const b9p = on(9, "pierde", 2.5);
  const b11w = 1 - on(11, "agua", 1.0);
  const b11mag = 1 - on(11, "temperatura", 0.8);

  return (
    <AbsoluteFill>
      <Bg />
      {/* 1 · gancho: arrocera GRANDE desde el fotograma 0; con «acaba» se levanta la tapa */}
      <Scene {...sc(1)}>
        <SVG>
          <g transform="translate(540 840) scale(1.15)"><Cooker t={t} lid={b1lid} bubbles={0.3 + 0.7 * b1lid} heat={0.5 + 0.3 * pulse} /></g>
        </SVG>
      </Scene>

      {/* 2 · la promesa: el interruptor con imán que se suelta */}
      <Scene {...sc(2)}>
        <SVG>
          <g transform="translate(540 730) scale(1.2)"><Thermostat t={t} mag={b2mag} sw={b2sw} heat={0.9 - 0.5 * b2sw} /></g>
        </SVG>
        <Chip text="Sin ordenador" o={chip(2)} />
        <Label x={190} y={640} text="imán" color={K.cold} size={44} box o={dim(sp(2, "imán"))} />
        <Label x={800} y={580} text="interruptor" color={K.flow} size={42} box o={dim(sp(2, "interruptor"))} />
      </Scene>

      {/* 3 · idea clave: con agua líquida no pasa de ~100 °C */}
      <Scene {...sc(3)}>
        <SVG>
          <g transform="translate(190 560)"><Graph p={b3p} kink={0.55} /></g>
        </SVG>
        <Chip text="La idea clave" o={chip(3)} />
        <Label x={540} y={640} text="agua líquida: unos 100 °C" color={K.cold} size={42} box o={dim(sp(3, "agua"))} />
        <Label x={540} y={985} text="tiempo →" color={K.white} size={34} o={dim(sp(3, "olla"))} />
      </Scene>

      {/* 4 · primero: el imán sujeta la palanca, la resistencia calienta */}
      <Scene {...sc(4)}>
        <SVG>
          <g transform="translate(540 730) scale(1.2)"><Thermostat t={t} mag={1} sw={0} heat={0.6 + 0.4 * pulse} /></g>
        </SVG>
        <Chip text="1 · Palanca abajo" o={chip(4)} />
        <Label x={190} y={640} text="el imán sujeta" color={K.cold} size={40} box o={dim(sp(4, "imán"))} />
        <Label x={540} y={1130} text="la resistencia calienta" color={K.hot} size={42} box o={dim(sp(4, "calienta"))} />
      </Scene>

      {/* 5 · segundo: el agua hierve, se absorbe, 100 °C */}
      <Scene {...sc(5)}>
        <SVG>
          <g transform="translate(540 730) scale(1.0)"><Cooker t={t} water={1 - 0.5 * on(5, "absorbiendo", 3)} bubbles={dim(on(5, "hierve"))} heat={0.6 + 0.3 * pulse} /></g>
        </SVG>
        <Chip text="2 · Hierve" o={chip(5)} />
        <Label x={540} y={1080} text="agua hirviendo: 100 °C" color={K.cold} size={42} box o={dim(sp(5, "temperatura"))} />
      </Scene>

      {/* 6 · tercero: sin agua, la temperatura sube */}
      <Scene {...sc(6)}>
        <SVG>
          <g transform="translate(540 540) scale(0.45)"><Cooker t={t} water={0} bubbles={0} heat={0.9} /></g>
          <g transform="translate(190 790)"><Graph p={b6p} h={320} kink={0.55} /></g>
        </SVG>
        <Chip text="3 · Se acaba el agua" o={chip(6)} />
        <Label x={760} y={870} text="sube" color={K.hot} size={50} o={dim(sp(6, "sube"))} />
      </Scene>

      {/* 7 · cuarto: ~103 °C, la ferrita pierde el magnetismo y el muelle suelta */}
      <Scene {...sc(7)}>
        <SVG>
          <g transform="translate(540 730) scale(1.2)"><Thermostat t={t} mag={b7mag} sw={b7sw} heat={0.9} /></g>
        </SVG>
        <Chip text="4 · Punto de corte" o={chip(7)} />
        <Label x={540} y={470} text="~103 °C" color={K.hot} size={72} o={dim(sp(7, "ciento"))} />
        <Label x={170} y={600} text="ferrita" color={K.flow} size={40} box o={dim(sp(7, "ferrita"))} />
        <Label x={790} y={960} text="muelle" color={K.white} size={40} box o={dim(sp(7, "muelle"))} />
      </Scene>

      {/* 8 · se corta el calor fuerte: mantener caliente o apagado */}
      <Scene {...sc(8)}>
        <SVG>
          <g transform="translate(540 710) scale(1.1)"><Cooker t={t} water={0} bubbles={0} heat={0.15 + 0.1 * pulse} warm /></g>
        </SVG>
        <Chip text="Fin de la cocción" o={chip(8)} />
        <Label x={540} y={1060} text="mantener caliente" color={K.hot} size={44} box o={dim(sp(8, "mantener"))} />
        <Label x={540} y={1130} text="o apagado" color={K.white} size={40} box o={dim(sp(8, "simplemente"))} />
      </Scene>

      {/* 9 · curiosidad: punto de Curie */}
      <Scene {...sc(9)}>
        <SVG>
          <g transform="translate(190 600)"><CurieGraph p={b9p} /></g>
        </SVG>
        <Chip text="Curiosidad" o={chip(9)} />
        <Label x={610} y={560} text="punto de Curie" color={K.flow} size={44} box o={dim(sp(9, "Curie"))} />
        <Label x={300} y={650} text="magnetismo" color={K.cold} size={36} o={dim(sp(9, "magnetismo"))} />
        <Label x={540} y={1000} text="temperatura →" color={K.white} size={34} o={dim(sp(9, "material"))} />
        <Label x={540} y={1080} text="Pierre Curie" color={K.white} size={48} box o={dim(sp(9, "Pierre"))} />
      </Scene>

      {/* 10 · otra: 1955, Japón, olla doble */}
      <Scene {...sc(10)}>
        <SVG>
          <g transform="translate(540 920)"><DoublePot t={t} boil={0.6 + 0.4 * dim(on(10, "doble"))} /></g>
        </SVG>
        <Chip text="Otra curiosidad" o={chip(10)} />
        <Label x={540} y={440} text="1955 · Japón" color={K.flow} size={60} o={dim(sp(10, "1955"))} />
        <Label x={540} y={1010} text="olla doble" color={K.white} size={42} box o={dim(sp(10, "olla"))} />
        <Label x={540} y={1090} text="interruptor que se curva" color={K.hot} size={40} box o={dim(sp(10, "curvaba"))} />
      </Scene>

      {/* 11 · cierre */}
      <Scene {...sc(11)}>
        <SVG>
          <g transform="translate(540 700) scale(1.0)"><Cooker t={t} water={b11w} bubbles={0.3 + 0.7 * b11w} heat={0.4 + 0.5 * b11mag} warm={b11mag < 0.2} /></g>
        </SVG>
        <Chip text="En resumen" o={chip(11)} />
        <Label x={540} y={1080} text="imán cede: listo" color={K.flow} size={46} box o={dim(sp(11, "cede"))} />
      </Scene>

      <HookTitle t={t} text={HOOK} />
      <Captions words={timing.words} t={t} />
      <Outro question="Sígueme" sub="y el próximo aparato lo eliges tú" frame={frame} start={Math.round(outroStart * fps)} />
      <Watermark t={t} outro={outroStart} />
      {debug && <SafeZones />}
    </AbsoluteFill>
  );
};
