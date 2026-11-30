// Episodio 182 · Cómo sale la cerveza del grifo (2D, plantilla de la serie). Aparatos genéricos, sin marcas. Tono informativo.
// Los cambios se atan a palabras de la voz con Wd(beat, "palabra"). Nada de texto en y > 1150 (subtítulos) ni x > 940 entre y 900-1420.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Bg, Scene, Chip, Label, Stamp, HookTitle, Watermark, Captions, Outro, SafeZones, Timing, K, ramp, span, useTiming } from "./kit2d/Kit";
import { C, Draught, GasBottle, Keg, CoilCooler, Glass, Thermo, NitroTap, Can, HandPump, Clock, GasMix, Cross } from "./GrifoCerveza";

export const COMP_ID = "GrifoCerveza";
export const HOOK = "Un gas empuja tu caña"; // = meta.portada (≤5 palabras, la última va en amarillo)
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
  const resW = ["gas", "frio", "presion"];
  const curR = resW.reduce((acc, w, k) => (t >= Wd(13, w) ? k : acc), -1);

  return (
    <AbsoluteFill>
      <Bg />
      {/* 1 · gancho: el sistema GRANDE desde el fotograma 0; en «gas» se ilumina la botella y fluye todo */}
      <Scene {...sc(1)}>
        <SVG><Draught t={t} gas={R(1, "gas", 0.5)} push={R(1, "empuja", 0.5)} hiGas={R(1, "gas", 0.5)} pour={R(1, "empuja", 0.5)} glassFill={0.15 + 0.7 * R(1, "empuja", 3)} foam={0.5} /></SVG>
        {chip(1, "POR DENTRO")}
        <Label x={540} y={1080} text="¿CAE SOLA?" size={50} box o={span(t, 1.8, Wd(1, "equivocados"))} />
        <Stamp x={540} y={1080} text="¡NO CAE SOLA!" size={56} p={ramp(t, Wd(1, "equivocados"), Wd(1, "equivocados") + 0.3) * (t < Wd(1, "gas") ? 1 : 0)} />
        <Label x={540} y={1080} text="¡LA EMPUJA UN GAS!" size={50} color={K.cold} box o={L(1, "gas")} />
      </Scene>

      {/* 2 · la promesa: cerveza + gas a presión, un tubo y el grifo */}
      <Scene {...sc(2)}>
        <SVG><Draught t={t} gas={R(2, "gas")} push={R(2, "empuja")} hiGas={R(2, "presion")} pour={R(2, "grifo", 0.6)} glassFill={0.15 + 0.7 * R(2, "grifo", 3)} foam={0.5} hiTube={R(2, "tubo")} /></SVG>
        {chip(2, "EL SECRETO")}
        <Label x={240} y={1010} text="GAS A PRESIÓN" size={36} color={K.cold} box o={L(2, "gas")} />
        <Label x={620} y={425} text="TUBO" size={38} color={K.flow} box o={L(2, "tubo")} />
        <Label x={840} y={1010} text="GRIFO" size={38} color={K.white} box o={L(2, "grifo")} />
      </Scene>

      {/* 3 · la idea clave: el gas empuja, el frío mantiene el gas disuelto y el grifo controla */}
      <Scene {...sc(3)}>
        <SVG><Draught t={t} gas={1} push={1} hiGas={t >= Wd(3, "gas") && t < Wd(3, "frio") ? 1 : 0} pour={R(3, "grifo", 0.6)} glassFill={0.5} foam={0.5} /></SVG>
        {chip(3, "LA IDEA CLAVE")}
        <Label x={200} y={1010} text="EL GAS EMPUJA" size={36} color={K.cold} box o={L(3, "gas")} />
        <Label x={540} y={1090} text="EL FRÍO LO MANTIENE DISUELTO" size={36} color={K.cold} box o={L(3, "frio")} />
        <Label x={830} y={1010} text="GRIFO" size={36} color={K.white} box o={L(3, "grifo")} />
      </Scene>

      {/* 4 · primero: una botella de CO₂ mete presión en el barril */}
      <Scene {...sc(4)}>
        <SVG><Draught t={t} gas={R(4, "mete", 0.6)} hiGas={R(4, "botella", 0.6)} /></SVG>
        {chip(4, "1 · EL GAS", K.cold)}
        <Label x={200} y={1010} text="CO₂" size={50} color={K.cold} box o={L(4, "dioxido")} />
        <Label x={560} y={1060} text="PRESIÓN EN EL BARRIL" size={40} color={K.flow} box o={L(4, "mete")} />
      </Scene>

      {/* 5 · segundo: la presión empuja la cerveza por un tubo hasta el grifo */}
      <Scene {...sc(5)}>
        <SVG><Draught t={t} gas={1} push={R(5, "empuja")} pour={R(5, "grifo", 0.6)} glassFill={0.15 + 0.7 * R(5, "grifo", 3)} foam={0.5} hiTube={R(5, "tubo")} /></SVG>
        {chip(5, "2 · LA CERVEZA SUBE")}
        <Label x={600} y={425} text="TUBO DESDE EL FONDO" size={36} color={K.flow} box o={L(5, "tubo")} />
        <Label x={820} y={1010} text="¡AL GRIFO!" size={44} color={K.white} box o={L(5, "grifo")} />
      </Scene>

      {/* 6 · tercero: el frío, serpentín enfriado */}
      <Scene {...sc(6)}>
        <SVG><CoilCooler t={t} flow={R(6, "pasa")} cold={R(6, "serpentin")} /></SVG>
        {chip(6, "3 · EL FRÍO", K.cold)}
        <Label x={540} y={1040} text="SERPENTÍN ENFRIADO" size={44} color={K.cold} box o={L(6, "serpentin")} />
        <Label x={540} y={1110} text="A POCOS GRADOS" size={40} color={K.white} box o={L(6, "pocos")} />
      </Scene>

      {/* 7 · cuarto: la espuma; si la cerveza está templada o la presión no cuadra, el gas disuelto se escapa */}
      <Scene {...sc(7)}>
        <SVG>
          <Glass x={380} y={560} s={1.6} t={t} fill={1} foam={0.3 + 0.7 * R(7, "escapa", 1)} over={R(7, "escapa", 1.2)} bub={R(7, "gas", 0.5)} />
          <Thermo x={800} y={700} level={0.3 + 0.6 * R(7, "templada", 0.8)} color={t >= Wd(7, "templada") ? K.hot : K.cold} s={1.1} o={dimTo(7, "templada")} />
        </SVG>
        {chip(7, "4 · LA ESPUMA", K.warn)}
        <Label x={800} y={960} text="TEMPLADA" size={40} color={K.hot} box o={L(7, "templada")} />
        <Label x={380} y={1030} text="EL GAS SE ESCAPA" size={42} color={K.cold} box o={L(7, "escapa")} />
      </Scene>

      {/* 8 · demasiada presión: espuma a chorros; poca: se queda sosa */}
      <Scene {...sc(8)}>
        <SVG>
          <Glass x={300} y={600} s={1.3} t={t} fill={0.9} foam={1} over={R(8, "demasiada", 1)} bub={0.6} />
          <Glass x={780} y={600} s={1.3} t={t} fill={0.8} foam={0.05} bub={0} o={dimTo(8, "poca")} />
        </SVG>
        {chip(8, "PRESIÓN")}
        <Label x={300} y={1010} text="DEMASIADA" size={40} color={K.warn} box o={L(8, "demasiada")} />
        <Label x={780} y={1010} text="POCA" size={40} color={K.cold} box o={L(8, "poca")} />
        <Label x={780} y={1080} text="SIN GAS" size={36} color={K.white} box o={L(8, "pierde")} />
      </Scene>

      {/* 9 · nitro: tres cuartas partes de nitrógeno, burbujas finas, espuma cremosa */}
      <Scene {...sc(9)}>
        <SVG>
          <GasMix x={540} y={560} p={R(9, "gas", 0.9)} o={dimTo(9, "gas")} />
          <Glass x={540} y={680} s={1.25} t={t} fill={0.9} foam={0.55 * R(9, "espuma", 1)} bub={R(9, "burbujas")} fine />
        </SVG>
        {chip(9, "LA «NITRO»", K.flow)}
        <Label x={820} y={780} text="¾ NITRÓGENO" size={38} color={K.flow} box o={L(9, "nitrogeno")} />
        <Label x={300} y={800} text="BURBUJAS FINAS" size={36} color={K.white} box o={L(9, "burbujas")} />
        <Label x={540} y={1060} text="ESPUMA CREMOSA" size={46} color={K.flow} box o={L(9, "cremosa")} />
      </Scene>

      {/* 10 · su grifo especial frena el chorro y obliga al nitrógeno a salir */}
      <Scene {...sc(10)}>
        <SVG><NitroTap cx={450} cy={640} s={1} t={t} flow={R(10, "frena")} /></SVG>
        {chip(10, "EL GRIFO ESPECIAL", K.flow)}
        <Label x={440} y={500} text="DISCO CON AGUJEROS" size={36} color={K.flow} box o={L(10, "frena")} />
        <Label x={540} y={1010} text="ESPUMA ESPESA" size={46} color={K.white} box o={L(10, "espuma")} />
      </Scene>

      {/* 11 · curiosidad: latas con bolita hueca */}
      <Scene {...sc(11)}>
        <SVG><Can cy={720} s={1} t={t} open={R(11, "abrirlas", 0.6)} o={0.95} /></SVG>
        {chip(11, "CURIOSIDAD")}
        <Label x={820} y={680} text="BOLITA HUECA" size={36} color={K.white} box o={L(11, "bolita")} />
        <Label x={540} y={1060} text="¡SUELTA GAS!" size={46} color={K.cold} box o={L(11, "suelta")} />
      </Scene>

      {/* 12 · otra: con una bomba de aire a mano, la cerveza se estropea en menos de un día */}
      <Scene {...sc(12)}>
        <SVG>
          <HandPump x={250} y={620} t={t} o={dimTo(12, "bomba")} />
          <Keg x={720} y={700} s={0.8} t={t} gas={0} />
          <Cross x={720} y={700} s={0.9} p={R(12, "estropea")} />
          <Clock x={720} y={1020} p={ramp(t, Wd(12, "estropea"), E(12) - 0.3)} o={dimTo(12, "menos")} />
        </SVG>
        {chip(12, "OTRA")}
        <Label x={250} y={1010} text="AIRE, NO GAS" size={38} color={K.warn} box o={L(12, "aire")} />
        <Label x={450} y={1100} text="< 1 DÍA" size={46} color={K.warn} box o={L(12, "menos")} />
      </Scene>

      {/* 13 · cierre: resumen */}
      <Scene {...sc(13)}>
        <SVG><Draught t={t} gas={1} push={1} hiGas={curR === 0 ? 1 : 0} pour={1} glassFill={0.6} foam={0.4} /></SVG>
        {chip(13, "RESUMEN")}
        <Label x={190} y={1010} text="GAS" size={44} color={curR === 0 ? K.cold : K.white} box o={dimTo(13, "gas")} />
        <Label x={540} y={1090} text="FRÍO" size={44} color={curR === 1 ? K.cold : K.white} box o={dimTo(13, "frio")} />
        <Label x={830} y={1010} text="PRESIÓN" size={44} color={curR === 2 ? K.flow : K.white} box o={dimTo(13, "presion")} />
      </Scene>

      <HookTitle t={t} text={HOOK} />
      <Captions words={timing.words} t={t} />
      <Outro question="Sígueme" sub="y el próximo aparato lo eliges tú" frame={frame} start={Math.round(outroStart * fps)} />
      <Watermark t={t} outro={outroStart} />
      {debug && <SafeZones />}
    </AbsoluteFill>
  );
};
