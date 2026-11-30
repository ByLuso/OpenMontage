// Episodio 183 · Cómo tritura una batidora de vaso (2D, plantilla de la serie). Aparatos genéricos, sin marcas.
// Los cambios se atan a palabras de la voz con Wd(beat, "palabra"). Nada de texto en y > 1150 (subtítulos) ni x > 940 entre y 900-1420.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Bg, Scene, Chip, Label, Stamp, HookTitle, Watermark, Captions, Outro, SafeZones, Timing, K, ramp, span, useTiming } from "./kit2d/Kit";
import { C, Blender, Blades, Dial, JarTop, PatentDoc, Shake, Flow } from "./Batidora";

export const COMP_ID = "Batidora";
export const HOOK = "Un remolino lo tritura"; // = meta.portada (≤5 palabras, la última va en amarillo)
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
  const L = (i: number, w: string, until?: number) => span(t, Wd(i, w), until ?? E(i));
  const dimTo = (i: number, w: string) => 0.35 + 0.65 * ramp(t, Wd(i, w), Wd(i, w) + 0.35);
  const R = (i: number, w: string, d = 0.4) => ramp(t, Wd(i, w), Wd(i, w) + d);
  const chip = (i: number, text: string, color?: string) => <Chip text={text} color={color} o={span(t, Math.max(S(i), i === 1 ? 1.8 : 0), E(i))} />;
  const resW = ["remolino", "cuchillas", "aristas"];
  const curR = resW.reduce((acc, w, k) => (t >= Wd(12, w) ? k : acc), -1);

  return (
    <AbsoluteFill>
      <Bg />
      {/* 1 · gancho: la batidora GRANDE desde el fotograma 0; en «remolino» se hunde la superficie y bajan los trozos */}
      <Scene {...sc(1)}>
        <SVG><Blender t={t} vortex={R(1, "remolino", 0.8)} /></SVG>
        {chip(1, "POR DENTRO")}
        <Label x={235} y={940} text="¿UN SECRETO?" size={40} box o={span(t, 1.8, Wd(1, "remolino"))} />
        <Label x={235} y={940} text="¡UN REMOLINO!" size={40} color={K.cold} box o={L(1, "remolino")} />
      </Scene>

      {/* 2 · la promesa: hélice de cuchillas inclinadas que gira rapidísimo y levanta el remolino */}
      <Scene {...sc(2)}>
        <SVG><Blender t={t} vortex={R(2, "remolino", 0.9)} hiBlades={t >= Wd(2, "helice") && t < Wd(2, "gira")} hiMotor={0} /></SVG>
        {chip(2, "EL SECRETO")}
        <Label x={235} y={940} text="HÉLICE" size={40} color={K.flow} box o={L(2, "helice")} />
        <Label x={840} y={940} text="GIRA" size={40} color={K.hot} box o={L(2, "gira")} />
        <Label x={840} y={520} text="REMOLINO" size={38} color={K.cold} box o={L(2, "remolino")} />
      </Scene>

      {/* 3 · la idea clave: el remolino lleva los trozos al fondo; las aristas rompen el giro */}
      <Scene {...sc(3)}>
        <SVG><Blender t={t} vortex={1} ridges={R(3, "aristas", 0.8)} /></SVG>
        {chip(3, "LA IDEA CLAVE")}
        <Label x={235} y={560} text="REMOLINO" size={38} color={K.cold} box o={L(3, "remolino")} />
        <Label x={840} y={700} text="ARISTAS" size={38} color={K.flow} box o={L(3, "aristas")} />
        <Label x={840} y={780} text="ROMPEN EL GIRO" size={30} color={K.white} box o={L(3, "rompen")} />
      </Scene>

      {/* 4 · primero: el motor, de ocho mil a treinta mil vueltas por minuto */}
      <Scene {...sc(4)}>
        <SVG><Dial cy={740} r={250} p={0.15 + 0.85 * R(4, "treinta", 1.2)} /></SVG>
        {chip(4, "1 · EL MOTOR", K.hot)}
        <Label x={250} y={1060} text="8.000" size={54} color={K.white} box o={L(4, "ocho")} />
        <Label x={820} y={1060} text="30.000" size={54} color={K.hot} box o={L(4, "treinta")} />
        <Label x={540} y={1120} text="VUELTAS POR MINUTO" size={36} color={K.white} box o={L(4, "vueltas")} />
      </Scene>

      {/* 5 · segundo: cuchillas inclinadas en varios ángulos empujan también hacia arriba */}
      <Scene {...sc(5)}>
        <SVG>
          <Blades x={540} y={760} s={3.1} t={t} spin={0} hi={t >= Wd(5, "angulos")} />
          {[-1, 1].map((k) => <Flow key={k} d={`M${k * 200 + 540},640 L${k * 200 + 540},470`} t={t} w={10} o={R(5, "arriba")} speed={200} color={K.cold} />)}
        </SVG>
        {chip(5, "2 · LAS CUCHILLAS")}
        <Label x={540} y={1010} text="VARIOS ÁNGULOS" size={46} color={K.flow} box o={L(5, "angulos")} />
        <Label x={540} y={440} text="TAMBIÉN HACIA ARRIBA" size={36} color={K.cold} box o={L(5, "arriba")} />
      </Scene>

      {/* 6 · tercero: el remolino arrastra los trozos de arriba abajo hasta las cuchillas */}
      <Scene {...sc(6)}>
        <SVG><Blender t={t} vortex={R(6, "gira", 0.8)} /></SVG>
        {chip(6, "3 · EL REMOLINO", K.cold)}
        <Label x={235} y={620} text="ESPIRAL" size={40} color={K.cold} box o={L(6, "espiral")} />
        <Label x={850} y={700} text="↓ AL FONDO" size={38} color={K.flow} box o={L(6, "abajo")} />
      </Scene>

      {/* 7 · cuarto: vaso liso → la mezcla gira en capas */}
      <Scene {...sc(7)}>
        <SVG><JarTop cy={720} r={250} t={t} ridged={0} /></SVG>
        {chip(7, "4 · EL VASO")}
        <Label x={540} y={1060} text="VASO LISO: GIRA EN CAPAS" size={42} color={K.warn} box o={L(7, "liso")} />
      </Scene>

      {/* 8 · aristas: rompen el giro y devuelven los trozos */}
      <Scene {...sc(8)}>
        <SVG><JarTop cy={720} r={250} t={t} ridged={R(8, "aristas", 0.8)} /></SVG>
        {chip(8, "4 · LAS ARISTAS")}
        <Label x={540} y={1060} text="ROMPEN EL GIRO" size={44} color={K.flow} box o={L(8, "rompen")} />
        <Label x={540} y={1125} text="TURBULENCIA" size={38} color={K.cold} box o={L(8, "turbulencias")} />
      </Scene>

      {/* 9 · truco: hueco de aire → añade líquido */}
      <Scene {...sc(9)}>
        <SVG><Blender t={t} vortex={R(9, "anade", 1)} air={R(9, "hueco", 0.6) * (1 - R(9, "anade", 0.9))} hiBlades={t >= Wd(9, "cuchilla") && t < Wd(9, "anade")} /></SVG>
        {chip(9, "TRUCO", K.flow)}
        <Label x={235} y={560} text="HUECO DE AIRE" size={32} color={K.warn} box o={span(t, Wd(9, "hueco"), Wd(9, "anade"))} />
        <Label x={840} y={560} text="+ LÍQUIDO" size={40} color={K.cold} box o={L(9, "anade")} />
      </Scene>

      {/* 10 · curiosidad: 1922, inventor de Wisconsin, patente de un mezclador eléctrico */}
      <Scene {...sc(10)}>
        <SVG>
          <PatentDoc x={330} y={700} s={0.85} />
          <Blender cx={800} cy={760} s={0.5} t={t} vortex={0} chunks={0} o={dimTo(10, "mezclador")} />
        </SVG>
        {chip(10, "CURIOSIDAD")}
        <Stamp x={330} y={1040} text="1922" size={76} rot={-8} p={ramp(t, Wd(10, "1922"), Wd(10, "1922") + 0.35)} />
        <Label x={770} y={500} text="WISCONSIN" size={38} color={K.white} box o={L(10, "wisconsin")} />
        <Label x={770} y={1010} text="ASPA EN EL FONDO" size={34} color={K.flow} box o={L(10, "aspa")} />
      </Scene>

      {/* 11 · otra: nació para batidos de leche y malta en los bares de refrescos */}
      <Scene {...sc(11)}>
        <SVG><Shake x={540} y={800} s={1.2} t={t} /></SVG>
        {chip(11, "OTRA")}
        <Label x={300} y={490} text="BARES DE REFRESCOS" size={34} color={K.white} box o={L(11, "bares")} />
        <Label x={540} y={1090} text="LECHE Y MALTA" size={46} color={K.flow} box o={L(11, "leche")} />
      </Scene>

      {/* 12 · cierre: resumen */}
      <Scene {...sc(12)}>
        <SVG><Blender t={t} vortex={curR >= 0 ? 1 : 0.4} ridges={curR >= 2 ? 1 : 0} hiBlades={curR === 1} /></SVG>
        {chip(12, "RESUMEN")}
        <Label x={235} y={560} text="REMOLINO" size={38} color={curR === 0 ? K.cold : K.white} box o={dimTo(12, "remolino")} />
        <Label x={840} y={900} text="CUCHILLAS" size={38} color={curR === 1 ? K.flow : K.white} box o={dimTo(12, "cuchillas")} />
        <Label x={235} y={900} text="ARISTAS" size={38} color={curR === 2 ? K.flow : K.white} box o={dimTo(12, "aristas")} />
      </Scene>

      <HookTitle t={t} text={HOOK} />
      <Captions words={timing.words} t={t} />
      <Outro question="Sígueme" sub="y el próximo aparato lo eliges tú" frame={frame} start={Math.round(outroStart * fps)} />
      <Watermark t={t} outro={outroStart} />
      {debug && <SafeZones />}
    </AbsoluteFill>
  );
};
