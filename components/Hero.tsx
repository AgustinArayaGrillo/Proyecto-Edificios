"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { edificio, marca, pisos } from "@/data/edificio";

// Hero con el render real de la torre. Las bandas de cada piso están medidas
// sobre la imagen (en píxeles de la imagen original, 1066 × 906).
const IMG = { src: "torre-mafalda.jpg", w: 1066, h: 906 };
const TORRE = { x0: 436, x1: 588, base: 782, alto: 26.85 }; // base = borde inferior del piso 1

const pisoY = (n: number) => TORRE.base - n * TORRE.alto;

export default function Hero() {
  const [sel, setSel] = useState(Math.round(edificio.pisos / 2));
  const piso = pisos[sel - 1];
  const cardX = TORRE.x1 + 46;
  const cardY = Math.min(Math.max(pisoY(sel) + TORRE.alto / 2 - 64, 20), IMG.h - 150);

  return (
    <section className="relative grid min-h-[100svh] w-full overflow-hidden bg-[#0b1322] md:grid-cols-[minmax(0,42fr)_minmax(0,58fr)]">
      {/* imagen */}
      <div className="relative order-1 h-[72svh] md:order-2 md:h-auto">
        <svg viewBox={`0 0 ${IMG.w} ${IMG.h}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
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

          <motion.image
            href={IMG.src}
            width={IMG.w}
            height={IMG.h}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2 }}
          />
          <rect width={IMG.w} height={IMG.h} fill="url(#izq)" pointerEvents="none" />
          <rect width={IMG.w} height={IMG.h} fill="url(#arriba)" pointerEvents="none" />

          {/* bandas por piso para el hover */}
          {pisos.map((p) => (
            <rect
              key={p.numero}
              x={TORRE.x0 - 6}
              y={pisoY(p.numero)}
              width={TORRE.x1 - TORRE.x0 + 12}
              height={TORRE.alto}
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={() => setSel(p.numero)}
              onClick={() => setSel(p.numero)}
            />
          ))}

          {/* piso seleccionado */}
          <motion.g animate={{ y: pisoY(sel) }} initial={false} transition={{ type: "spring", stiffness: 260, damping: 30 }} pointerEvents="none">
            <rect x={TORRE.x0 - 6} y={0} width={TORRE.x1 - TORRE.x0 + 12} height={TORRE.alto} fill="#e9b45f" opacity={0.35} filter="url(#glow)" />
            <rect x={TORRE.x0 - 6} y={0} width={TORRE.x1 - TORRE.x0 + 12} height={TORRE.alto} fill="#e9b45f" opacity={0.22} />
            <rect x={TORRE.x0 - 6} y={0} width={TORRE.x1 - TORRE.x0 + 12} height={TORRE.alto} fill="none" stroke="#c98a2e" strokeWidth={2} />
          </motion.g>
          <line
            x1={TORRE.x1 + 6}
            x2={cardX}
            y1={pisoY(sel) + TORRE.alto / 2}
            y2={cardY + 64}
            stroke="#c98a2e"
            strokeWidth={1.5}
            pointerEvents="none"
            style={{ transition: "all .35s cubic-bezier(.22,1,.36,1)" }}
          />

          {/* ficha del piso */}
          <foreignObject x={cardX} y={cardY} width={210} height={128} style={{ transition: "y .35s cubic-bezier(.22,1,.36,1)" }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={sel}
                initial={{ opacity: 0, x: 6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                transition={{ duration: 0.15 }}
                className="h-full rounded-[3px] bg-[#0b1322]/85 p-4 text-white shadow-2xl backdrop-blur-md"
              >
                <div className="text-[10px] uppercase tracking-[0.25em] text-white/50">Piso</div>
                <div className="font-serif text-[42px] leading-none">{sel}°</div>
                <div className="mt-2 text-[12px] text-white/80">{piso.tipologia}</div>
                <div className="mt-0.5 text-[12px] text-white/60">
                  {piso.unidades} {piso.unidades === 1 ? "unidad" : "unidades"} ·{" "}
                  <span className={piso.disponibles ? "text-[#f0c58a]" : "text-white/40"}>
                    {piso.disponibles ? `${piso.disponibles} disponible${piso.disponibles > 1 ? "s" : ""}` : "vendido"}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </foreignObject>
        </svg>
      </div>

      {/* texto */}
      <div className="relative order-2 flex flex-col justify-end px-6 pb-16 pt-10 md:order-1 md:px-12 md:pb-24 md:pt-28">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.2 }} className="max-w-xl">
          <div className="mb-5 text-[11px] uppercase tracking-[0.3em] text-white/60">
            {edificio.direccion} · {edificio.ciudad}
          </div>
          <h1 className="font-serif text-5xl font-light leading-[1.02] text-white lg:text-7xl">
            {edificio.pisos} pisos, <em className="text-[#f0c58a]">una ciudad</em> a tus pies.
          </h1>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-white/70">
            {marca.lema}. Pasá el mouse por la torre para ver cada piso.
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
      </div>
    </section>
  );
}
