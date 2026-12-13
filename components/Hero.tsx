"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import IsoPlan from "./IsoPlan";
import EscenaImg from "./Escena";
import { edificio, escenaDe, marca, pisos, tipologias, type Room } from "@/data/edificio";

// Hero con el render real de la torre. Las bandas de cada piso están medidas
// sobre la imagen (en píxeles de la imagen original, 1066 × 906).
const IMG = { src: "torre-mafalda.jpg", w: 1066, h: 906 };
const TORRE = { x0: 436, x1: 588, base: 782, alto: 26.85 }; // base = borde inferior del piso 1

// "Traba" del selector: cuánto hay que pasar dentro del piso vecino para cambiar
// (0 = cambia apenas cruzás la línea, 0.5 = hasta la mitad del piso).
const TRABA = 0.35;
// Resorte de la barra: rígido y con un poquito de rebote, para que se sienta el "clic" en cada piso.
const RESORTE = { type: "spring" as const, stiffness: 900, damping: 26, mass: 0.6 };
const ZOOM = 3.4;

const pisoY = (n: number) => TORRE.base - n * TORRE.alto;

export default function Hero() {
  const [sel, setSel] = useState(Math.round(edificio.pisos / 2));
  const [zoom, setZoom] = useState<number | null>(null);
  // ambiente abierto dentro de la planta (segundo nivel de zoom)
  const [amb, setAmb] = useState<{ room: Room; fx: number; fy: number } | null>(null);
  const ambRef = useRef(amb);
  ambRef.current = amb;
  const irAPiso = (n: number | null) => {
    setAmb(null);
    setZoom(n);
  };
  const svgRef = useRef<SVGSVGElement>(null);
  const selRef = useRef(sel);
  selRef.current = sel;

  const piso = pisos[sel - 1];
  const cardX = TORRE.x1 + 46;
  const cardY = Math.min(Math.max(pisoY(sel) + TORRE.alto / 2 - 72, 20), IMG.h - 160);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (ambRef.current) setAmb(null);
      else setZoom(null);
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);

  // Convierte la posición del mouse a coordenadas de la imagen y decide el piso con "traba".
  const mover = (e: React.MouseEvent) => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    const f = (TORRE.base - pt.y) / TORRE.alto; // 0..pisos, en pisos
    const actual = selRef.current;
    if (f > actual - 1 - TRABA && f < actual + TRABA) return; // seguimos trabados en este piso
    const nuevo = Math.min(edificio.pisos, Math.max(1, Math.floor(f) + 1));
    if (nuevo !== actual) setSel(nuevo);
  };

  // Zoom hacia el piso: escala la imagen y la desplaza para que el piso quede al centro.
  const cx = (TORRE.x0 + TORRE.x1) / 2;
  const cy = zoom ? pisoY(zoom) + TORRE.alto / 2 : 0;
  const camara = zoom
    ? { scale: ZOOM, x: IMG.w / 2 - ZOOM * cx, y: IMG.h / 2 - ZOOM * cy }
    : { scale: 1, x: 0, y: 0 };

  const tipo = zoom ? tipologias.find((t) => t.id === pisos[zoom - 1].tipologiaId)! : null;

  return (
    <section data-piso={sel} className="relative grid min-h-[100svh] w-full overflow-hidden bg-[#0b1322] md:grid-cols-[minmax(0,42fr)_minmax(0,58fr)]">
      {/* imagen */}
      <div className="relative order-1 h-[72svh] overflow-hidden md:order-2 md:h-auto">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${IMG.w} ${IMG.h}`}
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="izq" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#0b1322" stopOpacity="0.55" />
              <stop offset="0.25" stopColor="#0b1322" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="arriba" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0b1322" stopOpacity="0.45" />
              <stop offset="0.15" stopColor="#0b1322" stopOpacity="0" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-200%" width="140%" height="500%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>

          <motion.g
            animate={camara}
            initial={false}
            transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
            style={{ originX: 0, originY: 0 }}
          >
            <motion.image href={IMG.src} width={IMG.w} height={IMG.h} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }} />

            {/* piso seleccionado */}
            <motion.g animate={{ y: pisoY(sel) }} initial={false} transition={RESORTE} pointerEvents="none">
              <motion.g key={sel} initial={{ opacity: 0.55 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
                <rect x={TORRE.x0 - 6} y={0} width={TORRE.x1 - TORRE.x0 + 12} height={TORRE.alto} fill="#e9b45f" opacity={0.35} filter="url(#glow)" />
                <rect x={TORRE.x0 - 6} y={0} width={TORRE.x1 - TORRE.x0 + 12} height={TORRE.alto} fill="#e9b45f" opacity={0.22} />
                <rect x={TORRE.x0 - 6} y={0} width={TORRE.x1 - TORRE.x0 + 12} height={TORRE.alto} fill="none" stroke="#c98a2e" strokeWidth={2} />
              </motion.g>
            </motion.g>

            {/* zona sensible de la torre */}
            <rect
              x={TORRE.x0 - 14}
              y={pisoY(edificio.pisos)}
              width={TORRE.x1 - TORRE.x0 + 28}
              height={edificio.pisos * TORRE.alto}
              fill="transparent"
              className="cursor-pointer"
              onMouseMove={mover}
              onClick={() => irAPiso(selRef.current)}
            />
          </motion.g>

          <rect width={IMG.w} height={IMG.h} fill="url(#izq)" pointerEvents="none" />
          <rect width={IMG.w} height={IMG.h} fill="url(#arriba)" pointerEvents="none" />

          <AnimatePresence>
            {!zoom && (
              <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <motion.line
                  x1={TORRE.x1 + 6}
                  x2={cardX}
                  initial={false}
                  animate={{ y1: pisoY(sel) + TORRE.alto / 2, y2: cardY + 72 }}
                  transition={RESORTE}
                  stroke="#c98a2e"
                  strokeWidth={1.5}
                  pointerEvents="none"
                />
                {/* ficha del piso */}
                <motion.foreignObject x={cardX} width={214} height={146} initial={false} animate={{ y: cardY }} transition={RESORTE}>
                  <div className="h-full rounded-[3px] bg-[#0b1322]/85 p-4 text-white shadow-2xl backdrop-blur-md">
                    <div className="text-[10px] uppercase tracking-[0.25em] text-white/50">Piso</div>
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.div
                        key={sel}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.16 }}
                      >
                        <div className="font-serif text-[40px] leading-none">{sel}°</div>
                        <div className="mt-1.5 text-[12px] text-white/80">{piso.tipologia}</div>
                        <div className="mt-0.5 text-[12px] text-white/60">
                          {piso.unidades} {piso.unidades === 1 ? "unidad" : "unidades"} ·{" "}
                          <span className={piso.disponibles ? "text-[#f0c58a]" : "text-white/40"}>
                            {piso.disponibles ? `${piso.disponibles} disponible${piso.disponibles > 1 ? "s" : ""}` : "vendido"}
                          </span>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                    <button onClick={() => irAPiso(sel)} className="mt-2 text-[11px] font-medium text-[#f0c58a] hover:text-white">
                      Ver la planta →
                    </button>
                  </div>
                </motion.foreignObject>
              </motion.g>
            )}
          </AnimatePresence>
        </svg>
      </div>

      {/* texto */}
      <motion.div
        animate={{ opacity: zoom ? 0 : 1 }}
        className="relative order-2 flex flex-col justify-end px-6 pb-16 pt-10 md:order-1 md:px-12 md:pb-24 md:pt-28"
      >
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.2 }} className="max-w-xl">
          <div className="mb-5 text-[11px] uppercase tracking-[0.3em] text-white/60">
            {edificio.direccion} · {edificio.ciudad}
          </div>
          <h1 className="font-serif text-5xl font-light leading-[1.02] text-white lg:text-7xl">
            {edificio.pisos} pisos, <em className="text-[#f0c58a]">una ciudad</em> a tus pies.
          </h1>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-white/70">
            {marca.lema}. Recorré la torre con el mouse y hacé clic en un piso para ver su planta.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#tipologias" className="rounded-full bg-[#f0c58a] px-6 py-3 text-[13px] font-medium text-[#1a140d] transition hover:bg-white">
              Ver departamentos
            </a>
            <a href="#contacto" className="rounded-full border border-white/30 px-6 py-3 text-[13px] text-white transition hover:border-white">
              Consultar
            </a>
          </div>
        </motion.div>
      </motion.div>

      {/* vista del piso: aparece cuando termina el zoom */}
      <AnimatePresence>
        {zoom && tipo && (
          <motion.div
            key="planta"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 0.75, duration: 0.5 } }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
            className="absolute inset-0 z-20 grid items-center gap-8 bg-[#0b1322]/80 px-6 pb-10 pt-24 backdrop-blur-sm md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:px-12"
          >
            <motion.div
              initial={{ scale: 0.85, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1, transition: { delay: 0.9, duration: 0.7, ease: [0.22, 1, 0.36, 1] } }}
              className="mx-auto w-full max-w-[760px]"
            >
              <motion.div
                animate={amb ? { scale: 3.2, opacity: 0 } : { scale: 1, opacity: 1 }}
                transition={amb ? { scale: { duration: 0.8, ease: [0.65, 0, 0.35, 1] }, opacity: { delay: 0.45, duration: 0.35 } } : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: amb ? `${amb.fx * 100}% ${amb.fy * 100}%` : "50% 50%" }}
              >
                <IsoPlan rooms={tipo.ambientes} onSelect={(room, fx, fy) => setAmb({ room, fx, fy })} />
              </motion.div>
              <p className="mt-2 text-center text-[12px] text-white/45">Hacé clic en un ambiente para entrar</p>
            </motion.div>
            <motion.aside
              initial={{ x: 30, opacity: 0 }}
              animate={{ x: 0, opacity: 1, transition: { delay: 1.05, duration: 0.5 } }}
              className="text-white"
            >
              <div className="text-[11px] uppercase tracking-[0.25em] text-white/50">
                Piso {zoom}° · {tipo.subtitulo}
              </div>
              <h2 className="mt-2 font-serif text-4xl italic md:text-5xl">{tipo.nombre}</h2>
              <div className="mt-6 grid max-w-sm grid-cols-3 border-y border-white/10 py-5 text-center">
                <Dato v={`${tipo.m2Totales}`} l="m² totales" />
                <Dato v={`${tipo.dormitorios}`} l={tipo.dormitorios > 1 ? "dormitorios" : "dormitorio"} />
                <Dato v={`${tipo.banos}`} l={tipo.banos > 1 ? "baños" : "baño"} />
              </div>
              <p className="mt-5 text-[13px] text-white/60">
                {pisos[zoom - 1].disponibles
                  ? `${pisos[zoom - 1].disponibles} unidad${pisos[zoom - 1].disponibles > 1 ? "es" : ""} disponible${pisos[zoom - 1].disponibles > 1 ? "s" : ""} en este piso`
                  : "Este piso está vendido. Consultá por unidades similares."}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#contacto" onClick={() => irAPiso(null)} className="rounded-full bg-[#f0c58a] px-6 py-3 text-[13px] font-medium text-[#1a140d] transition hover:bg-white">
                  Consultar este piso
                </a>
                <button onClick={() => irAPiso(null)} className="rounded-full border border-white/30 px-6 py-3 text-[13px] text-white transition hover:border-white">
                  ← Volver a la torre
                </button>
              </div>
              <div className="mt-6 flex gap-2">
                {[-1, 1].map((d) => {
                  const n = zoom + d;
                  if (n < 1 || n > edificio.pisos) return null;
                  return (
                    <button
                      key={d}
                      onClick={() => {
                        setSel(n);
                        irAPiso(n);
                      }}
                      className="text-[12px] text-white/50 hover:text-white"
                    >
                      {d < 0 ? `↓ Piso ${n}°` : `↑ Piso ${n}°`}
                    </button>
                  );
                })}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ambiente: tercer nivel, aparece al terminar el zoom sobre la planta */}
      <AnimatePresence>
        {zoom && amb && (
          <motion.div
            key="ambiente"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 0.55, duration: 0.5 } }}
            exit={{ opacity: 0, transition: { duration: 0.35 } }}
            className="absolute inset-0 z-30 overflow-hidden bg-black"
          >
            <motion.div
              key={amb.room.name}
              initial={{ scale: 1.25 }}
              animate={{ scale: 1, transition: { delay: 0.55, duration: 1.4, ease: [0.22, 1, 0.36, 1] } }}
              className="absolute inset-0"
            >
              <EscenaImg escena={escenaDe(amb.room.name)!} className="h-full w-full" />
            </motion.div>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1322]/80 via-transparent via-45% to-[#0b1322]/20" />
            <div className="absolute inset-x-0 bottom-0 px-6 pb-10 md:px-12 md:pb-14">
              <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1, transition: { delay: 0.9, duration: 0.6 } }}>
                <div className="text-[11px] uppercase tracking-[0.3em] text-white/60">
                  Piso {zoom}° · {tipo?.nombre}
                </div>
                <h2 className="mt-1 font-serif text-6xl font-light italic text-white md:text-[110px] md:leading-[0.95]">{amb.room.name}</h2>
                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <button onClick={() => setAmb(null)} className="rounded-full bg-white px-5 py-2.5 text-[12px] font-medium text-black transition hover:bg-[#f0c58a]">
                    ← Volver a la planta
                  </button>
                  {tipo?.ambientes
                    .filter((r) => escenaDe(r.name) && r.name !== amb.room.name)
                    .map((r) => (
                      <button
                        key={r.name}
                        onClick={() => setAmb({ ...amb, room: r })}
                        className="rounded-full border border-white/30 px-4 py-2.5 text-[12px] text-white/85 backdrop-blur transition hover:border-white"
                      >
                        {r.name}
                      </button>
                    ))}
                </div>
              </motion.div>
            </div>
            <div className="absolute right-6 top-24 rounded-full bg-black/30 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-white/70 backdrop-blur md:right-12">
              Render ilustrativo
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function Dato({ v, l }: { v: string; l: string }) {
  return (
    <div>
      <div className="font-serif text-3xl">{v}</div>
      <div className="mt-1 text-[10px] uppercase tracking-[0.2em] text-white/50">{l}</div>
    </div>
  );
}
