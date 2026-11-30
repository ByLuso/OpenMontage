// Episodio 181 · Cómo funciona la afeitadora eléctrica (2D, plantilla de la serie). Aparatos genéricos, sin marcas.
// Los cambios se atan a palabras de la voz con Wd(beat, "palabra"). Nada de texto en y > 1150 (subtítulos) ni x > 940 entre y 900-1420.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Bg, Scene, Chip, Label, Stamp, HookTitle, Watermark, Captions, Outro, SafeZones, Timing, K, ramp, span, useTiming } from "./kit2d/Kit";
import { C, FoilCut, Shaver, FoilTop, MotorDrive, RotaryHeads, PatentDoc, Scissors } from "./Afeitadora";

export const COMP_ID = "Afeitadora";
export const HOOK = "Una lámina te salva"; // = meta.portada (≤5 palabras, la última va en amarillo)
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
  const FY = 760, FS = 0.95;
  const resW = ["lámina", "cuchilla", "motor"];
  const curR = resW.reduce((acc, w, k) => (t >= Wd(12, w) ? k : acc), -1);

  return (
    <AbsoluteFill>
      <Bg />
      {/* 1 · gancho: la afeitadora GRANDE desde el fotograma 0; en «equivocados» se ilumina la lámina */}
      <Scene {...sc(1)}>
        <SVG><Shaver cy={720} s={1.1} t={t} on={1} glow={R(1, "equivocados", 0.5)} /></SVG>
        {chip(1, "POR DENTRO")}
        <Label x={540} y={1100} text="¿CUCHILLA EN LA PIEL?" size={46} box o={span(t, 1.8, Wd(1, "equivocados"))} />
        <Stamp x={540} y={1100} text="¡NO!" size={64} p={ramp(t, Wd(1, "equivocados"), Wd(1, "equivocados") + 0.3)} />
      </Scene>

      {/* 2 · la promesa: entre la piel y las cuchillas hay una lámina con agujeros */}
      <Scene {...sc(2)}>
        <SVG>
          <FoilCut cy={FY} s={FS} t={t} osc={R(2, "cuchillas")} grow={R(2, "pelo", 1.2)} hl={t >= Wd(2, "lamina") && t < Wd(2, "agujeros") ? "foil" : ""} />
        </SVG>
        {chip(2, "EL SECRETO")}
        <Label x={190} y={1010} text="PIEL" size={38} color={K.hot} box o={L(2, "piel")} />
        <Label x={540} y={600} text="CUCHILLAS" size={38} color={K.white} box o={L(2, "cuchillas")} />
        <Label x={520} y={1010} text="LÁMINA" size={38} color={K.cold} box o={L(2, "lamina")} />
        <Label x={800} y={1010} text="AGUJEROS" size={38} color={K.flow} box o={L(2, "agujeros")} />
      </Scene>

      {/* 3 · la idea clave: la lámina protege, la cuchilla corta como unas tijeras */}
      <Scene {...sc(3)}>
        <SVG>
          <FoilCut cy={FY - 30} s={FS} t={t} osc={R(3, "cuchilla")} grow={1} cut={R(3, "corta", 1.2)} hl={t >= Wd(3, "cuchilla") ? "blade" : t >= Wd(3, "lamina") ? "foil" : ""} />
          <Scissors x={430} y={1085} s={0.8} p={t > Wd(3, "tijeras") ? 0.5 + 0.5 * Math.sin((t - Wd(3, "tijeras")) * 9) : 0} o={dimTo(3, "tijeras")} />
        </SVG>
        {chip(3, "LA IDEA CLAVE")}
        <Label x={230} y={985} text="PROTEGE" size={40} color={K.cold} box o={L(3, "protege")} />
        <Label x={760} y={985} text="CORTA" size={40} color={K.flow} box o={L(3, "corta")} />
      </Scene>

      {/* 4 · primero: la lámina, chapa finísima con agujeros */}
      <Scene {...sc(4)}>
        <SVG>
          <FoilTop cy={720} s={1} hi={R(4, "metalica")} />
          <rect x={200} y={1000} width={680} height={10 + 6 * R(4, "finisima")} rx={4} fill={K.cold} opacity={dimTo(4, "finisima")} />
        </SVG>
        {chip(4, "1 · LA LÁMINA", K.cold)}
        <Label x={540} y={1065} text="GROSOR: FINÍSIMO" size={40} color={K.cold} box o={L(4, "finisima")} />
        <Label x={540} y={950} text="AGUJEROS" size={40} color={K.flow} box o={L(4, "llena")} />
      </Scene>

      {/* 5 · segundo: el pelo se cuela por los agujeros */}
      <Scene {...sc(5)}>
        <SVG><FoilCut cy={FY} s={FS} t={t} grow={0.1 + 0.9 * R(5, "cuelan", 1.4)} /></SVG>
        {chip(5, "2 · EL PELO ENTRA")}
        <Label x={540} y={1010} text="ENTRA POR LOS AGUJEROS" size={40} color={K.white} box o={span(t, Wd(5, "cuelan"), Wd(5, "atrapados"))} />
        <Label x={540} y={1010} text="¡ATRAPADO!" size={50} color={K.flow} box o={L(5, "atrapados")} />
      </Scene>

      {/* 6 · tercero: el motor mueve las cuchillas de lado a lado más de 60 veces por segundo */}
      <Scene {...sc(6)}>
        <SVG><MotorDrive cy={680} s={1} t={t} spin={R(6, "mueve")} /></SVG>
        {chip(6, "3 · EL MOTOR", K.hot)}
        <Label x={300} y={880} text="MOTOR" size={44} color={K.hot} box o={L(6, "motor")} />
        <Label x={760} y={880} text="CUCHILLAS" size={40} color={K.white} box o={L(6, "cuchillas")} />
        <Label x={540} y={1060} text="+60 VAIVENES POR SEGUNDO" size={42} color={K.flow} box o={L(6, "sesenta")} />
      </Scene>

      {/* 7 · cuarto: la cuchilla roza la lámina por dentro y corta el pelo que asoma */}
      <Scene {...sc(7)}>
        <SVG><FoilCut cy={FY} s={FS} t={t} osc={1} grow={1} cut={R(7, "corta", 1.4)} hl={t >= Wd(7, "corta") ? "blade" : t >= Wd(7, "roza") ? "foil" : ""} /></SVG>
        {chip(7, "4 · EL CORTE")}
        <Label x={540} y={600} text="ROZA LA LÁMINA" size={40} color={K.cold} box o={span(t, Wd(7, "roza"), Wd(7, "corta"))} />
        <Label x={540} y={1010} text="¡CORTA JUSTO AL ENTRAR!" size={44} color={K.flow} box o={L(7, "corta")} />
      </Scene>

      {/* 8 · los de cabezales redondos: cuchillas que giran bajo cada cabezal */}
      <Scene {...sc(8)}>
        <SVG><RotaryHeads cy={700} s={0.9} t={t} spin={R(8, "giran")} o={dimTo(8, "hacen")} /></SVG>
        {chip(8, "CABEZALES REDONDOS")}
        <Label x={540} y={1060} text="GIRAN EN CÍRCULO" size={44} color={K.flow} box o={L(8, "giran")} />
      </Scene>

      {/* 9 · el hueco entre piel y cuchilla evita los cortes */}
      <Scene {...sc(9)}>
        <SVG>
          <FoilCut cy={FY} s={FS} t={t} osc={0.6} grow={1} cut={1} hl={t >= Wd(9, "hueco") ? "gap" : ""} />
        </SVG>
        {chip(9, "EL HUECO")}
        <Label x={880} y={780} text="HUECO" size={40} color={K.flow} box o={L(9, "hueco")} />
        <Label x={540} y={1010} text="CUCHILLA LEJOS DE LA PIEL" size={40} color={K.white} box o={L(9, "lejos")} />
        <Label x={540} y={600} text="¡SIN CORTES!" size={46} color={K.cold} box o={L(9, "cortes")} />
      </Scene>

      {/* 10 · curiosidad: 1928, militar estadounidense, motor */}
      <Scene {...sc(10)}>
        <SVG>
          <PatentDoc x={330} y={700} s={0.85} />
          <g transform="translate(790,700)" opacity={dimTo(10, "militar")}>
            <path d="M0,-120 L36,-40 L124,-30 L58,28 L76,116 L0,72 L-76,116 L-58,28 L-124,-30 L-36,-40 Z" fill={K.flow} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          </g>
        </SVG>
        {chip(10, "CURIOSIDAD")}
        <Stamp x={330} y={1040} text="1928" size={76} rot={-8} p={ramp(t, Wd(10, "1928"), Wd(10, "1928") + 0.35)} />
        <Label x={790} y={870} text="MILITAR EE. UU." size={38} color={K.white} box o={L(10, "militar")} />
        <Label x={790} y={940} text="CON MOTOR" size={38} color={K.hot} box o={L(10, "motor")} />
      </Scene>

      {/* 11 · otra: sin cuchilla de afeitar, dos placas con aberturas cortan el pelo entre sí */}
      <Scene {...sc(11)}>
        <SVG><FoilCut cy={FY} s={FS} t={t} osc={R(11, "placas")} grow={1} cut={R(11, "cortaban", 1.2)} plates body={0} /></SVG>
        {chip(11, "OTRA")}
        <Label x={540} y={560} text="SIN CUCHILLA DE AFEITAR" size={40} color={K.warn} box o={span(t, Wd(11, "no"), Wd(11, "dos"))} />
        <Label x={540} y={560} text="DOS PLACAS CON ABERTURAS" size={40} color={K.flow} box o={L(11, "placas")} />
      </Scene>

      {/* 12 · cierre: resumen */}
      <Scene {...sc(12)}>
        <SVG><FoilCut cy={FY} s={FS} t={t} osc={curR >= 1 ? 1 : 0} grow={1} cut={curR >= 1 ? 1 : 0} hl={curR === 0 ? "foil" : curR === 1 ? "blade" : ""} /></SVG>
        {chip(12, "RESUMEN")}
        <Label x={190} y={1010} text="LÁMINA" size={40} color={curR === 0 ? K.cold : K.white} box o={dimTo(12, "lamina")} />
        <Label x={500} y={1010} text="CUCHILLA" size={40} color={curR === 1 ? K.flow : K.white} box o={dimTo(12, "cuchilla")} />
        <Label x={800} y={1010} text="MOTOR" size={40} color={curR === 2 ? K.hot : K.white} box o={dimTo(12, "motor")} />
      </Scene>

      <HookTitle t={t} text={HOOK} />
      <Captions words={timing.words} t={t} />
      <Outro question="Sígueme" sub="y el próximo aparato lo eliges tú" frame={frame} start={Math.round(outroStart * fps)} />
      <Watermark t={t} outro={outroStart} />
      {debug && <SafeZones />}
    </AbsoluteFill>
  );
};
