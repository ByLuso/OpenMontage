// Episodio 180 · Cómo hace cubitos la máquina de hielo del congelador o la de bar. Sin marcas.
// Cada beat es una <Scene> con su dibujo y 1-3 etiquetas. Cambios atados a palabras con Wd(beat, "palabra").
// Nada de texto en y > 1150 (subtítulos) ni x > 940 entre y 900-1420 (botones de TikTok).
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Bg, Scene, Chip, Label, HookTitle, Watermark, Captions, Outro, SafeZones, Timing, K, ramp, span, useTiming } from "./kit2d/Kit";
import { C, Cube, Mold, Sensor, Bin, Plate, BigCube, Paddle } from "./MaquinaHielo";

export const COMP_ID = "MaquinaHielo";
export const HOOK = "Hielo con un calefactor"; // = meta.portada (≤5 palabras, la última va en amarillo)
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

  const b1heat = on(1, "calefactor", 0.6);
  const b2heat = on(2, "calienta", 0.8);
  const b4water = on(4, "molde", 3.0);
  const b5ice = on(5, "hielo", 1.5);
  const b6loose = on(6, "despeguen", 1.0);
  const b7fall = on(7, "empujan", 1.5);
  const b9layers = on(9, "capa", 4.0);
  const b11 = on(11, "congela", 1.0);

  return (
    <AbsoluteFill>
      <Bg />
      {/* 1 · gancho: molde GRANDE desde el fotograma 0; con «calefactor» se enciende la resistencia */}
      <Scene {...sc(1)}>
        <SVG>
          <g transform="translate(540 700) scale(1.3)"><Mold t={t} ice={1} cold={1 - b1heat} heat={b1heat} /></g>
        </SVG>
      </Scene>

      {/* 2 · la promesa: frío para congelar, calor para soltar */}
      <Scene {...sc(2)}>
        <SVG>
          <g transform="translate(540 700) scale(1.3)"><Mold t={t} ice={1} cold={1 - b2heat} heat={b2heat} loose={0.6 * b2heat} /></g>
        </SVG>
        <Chip text="Frío y calor" o={chip(2)} />
        <Label x={540} y={1040} text="enfría: congela" color={K.cold} size={44} box o={dim(sp(2, "enfría", Wd(2, "calienta") - 0.1))} />
        <Label x={540} y={1040} text="calienta: suelta" color={K.hot} size={44} box o={t < Wd(2, "calienta") ? 0 : span(t, Wd(2, "calienta"), E(2))} />
      </Scene>

      {/* 3 · idea clave */}
      <Scene {...sc(3)}>
        <SVG>
          <g transform="translate(540 700) scale(1.3)"><Mold t={t} ice={1} cold={0.5 + 0.5 * Math.sin(t) } heat={dim(on(3, "calor")) * 0.6} loose={0.3 * on(3, "despega")} /></g>
        </SVG>
        <Chip text="La idea clave" o={chip(3)} />
        <Label x={250} y={1040} text="frío = hielo" color={K.cold} size={42} box o={dim(sp(3, "frío"))} />
        <Label x={780} y={1040} text="calor suave = suelta" color={K.hot} size={40} box o={dim(sp(3, "calor"))} />
      </Scene>

      {/* 4 · primero: válvula, agua al molde, frío */}
      <Scene {...sc(4)}>
        <SVG>
          <g transform="translate(540 760) scale(1.2)"><Mold t={t} water={b4water} pour={on(4, "válvula", 0.3) * (1 - on(4, "congela", 0.6) * 0)} cold={dim(on(4, "frío")) * on(4, "frío")} /></g>
        </SVG>
        <Chip text="1 · Se llena el molde" o={chip(4)} />
        <Label x={540} y={440} text="válvula" color={K.white} size={42} o={dim(sp(4, "válvula"))} />
        <Label x={540} y={1100} text="el frío del congelador" color={K.cold} size={42} box o={dim(sp(4, "frío"))} />
      </Scene>

      {/* 5 · segundo: termostato mide; agua → hielo */}
      <Scene {...sc(5)}>
        <SVG>
          <g transform="translate(570 760) scale(1.2)"><Mold t={t} water={1 - 0.2 * b5ice} ice={b5ice} cold={0.6} /></g>
          <g transform="translate(130 760)"><Sensor v={1 - 0.8 * b5ice} t={t} /></g>
        </SVG>
        <Chip text="2 · ¿Ya es hielo?" o={chip(5)} />
        <Label x={150} y={570} text="termostato" color={K.flow} size={40} box o={dim(sp(5, "termostato"))} />
        <Label x={540} y={1100} text="baja la temperatura: hielo" color={K.cold} size={40} box o={dim(sp(5, "baja"))} />
      </Scene>

      {/* 6 · tercero: la resistencia calienta unos segundos y los cubos se despegan */}
      <Scene {...sc(6)}>
        <SVG>
          <g transform="translate(540 700) scale(1.3)"><Mold t={t} ice={1} heat={0.5 + 0.5 * dim(on(6, "calienta")) * pulse} loose={b6loose} /></g>
        </SVG>
        <Chip text="3 · Un poco de calor" o={chip(6)} />
        <Label x={540} y={1050} text="resistencia: unos segundos" color={K.hot} size={42} box o={dim(sp(6, "resistencia"))} />
        <Label x={540} y={1120} text="los cubitos se despegan" color={K.white} size={40} box o={dim(sp(6, "despeguen"))} />
      </Scene>

      {/* 7 · cuarto: paletas empujan al cajón; brazo comprueba */}
      <Scene {...sc(7)}>
        <SVG>
          <g transform="translate(540 540) scale(0.9)"><Mold t={t} ice={1 - b7fall} loose={1} hideCubes={b7fall > 0.95} /></g>
          <g transform="translate(540 480) scale(0.45)"><Paddle ang={-60 + 120 * b7fall} /></g>
          {[0, 1, 2, 3, 4].map((i) => {
            const y = 600 + 330 * Math.pow(b7fall, 1.5) + i * 0;
            const x = 540 + (i - 2) * 100 * (0.9 - 0.4 * b7fall);
            return b7fall > 0.05 ? <g key={i} transform={`translate(${x} ${Math.min(y + (i % 2) * 20, 900)})`}><Cube s={0.7} rot={i * 12} /></g> : null;
          })}
          <g transform="translate(540 1070) scale(0.75)"><Bin fill={0.15 + 0.3 * b7fall} t={t} /></g>
        </SVG>
        <Chip text="4 · Al cajón" o={chip(7)} />
        <Label x={190} y={770} text="paletas" color={K.white} size={40} box o={dim(sp(7, "paletas"))} />
        <Label x={800} y={440} text="brazo" color={K.flow} size={40} box o={dim(sp(7, "brazo"))} />
      </Scene>

      {/* 8 · el hielo levanta el brazo: cajón lleno, para */}
      <Scene {...sc(8)}>
        <SVG>
          <g transform="translate(540 840) scale(1.2)"><Bin fill={0.15 + 0.85 * on(8, "hielo", 2.0)} t={t} /></g>
        </SVG>
        <Chip text="Brazo detector" o={chip(8)} />
        <Label x={540} y={470} text="hielo levanta el brazo" color={K.flow} size={42} box o={dim(sp(8, "levanta"))} />
        <Label x={540} y={1130} text="cajón lleno: para" color={K.warn} size={46} box o={dim(sp(8, "lleno"))} />
      </Scene>

      {/* 9 · las de bar: placa fría, agua que corre, capas */}
      <Scene {...sc(9)}>
        <SVG>
          <g transform="translate(540 760) scale(1.3)"><Plate t={t} layers={b9layers} /></g>
        </SVG>
        <Chip text="La máquina de bar" o={chip(9)} />
        <Label x={540} y={1020} text="agua que corre sobre placa fría" color={K.cold} size={36} box o={dim(sp(9, "corre"))} />
        <Label x={540} y={1100} text="capa a capa" color={K.flow} size={46} box o={dim(sp(9, "capa"))} />
      </Scene>

      {/* 10 · curiosidad: transparentes */}
      <Scene {...sc(10)}>
        <SVG>
          <g transform="translate(540 760)"><BigCube cloudy={0} t={t} /></g>
          {Array.from({ length: 6 }).map((_, i) => { const ph = (t * 0.4 + i / 6) % 1; return <circle key={i} cx={240 + ph * 300} cy={640 - 60 * ph + 20 * Math.sin(t * 3 + i)} r={8} fill="#FFFFFF" opacity={0.7 * (1 - ph) * dim(on(10, "aire"))} />; })}
        </SVG>
        <Chip text="Curiosidad" o={chip(10)} />
        <Label x={540} y={1040} text="transparente" color={K.cold} size={50} box o={dim(sp(10, "transparentes"))} />
        <Label x={760} y={540} text="aire fuera" color={K.white} size={38} o={dim(sp(10, "aire"))} />
      </Scene>

      {/* 11 · otra: la cubitera, hielo turbio */}
      <Scene {...sc(11)}>
        <SVG>
          <g transform="translate(540 760)"><BigCube cloudy={b11} t={t} /></g>
        </SVG>
        <Chip text="Otra curiosidad" o={chip(11)} />
        <Label x={540} y={1040} text="turbio: aire atrapado" color={K.white} size={46} box o={dim(sp(11, "encierra"))} />
      </Scene>

      {/* 12 · cierre */}
      <Scene {...sc(12)}>
        <SVG>
          <g transform="translate(540 660) scale(1.2)"><Mold t={t} ice={1} cold={0.5} heat={0.5 * pulse} /></g>
        </SVG>
        <Chip text="En resumen" o={chip(12)} />
        <Label x={190} y={1040} text="frío" color={K.cold} size={42} box o={dim(sp(12, "frío"))} />
        <Label x={540} y={1040} text="calor" color={K.hot} size={42} box o={dim(sp(12, "calor"))} />
        <Label x={850} y={1040} text="brazo" color={K.flow} size={42} box o={dim(sp(12, "brazo"))} />
      </Scene>

      <HookTitle t={t} text={HOOK} />
      <Captions words={timing.words} t={t} />
      <Outro question="Sígueme" sub="y el próximo aparato lo eliges tú" frame={frame} start={Math.round(outroStart * fps)} />
      <Watermark t={t} outro={outroStart} />
      {debug && <SafeZones />}
    </AbsoluteFill>
  );
};
