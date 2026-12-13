"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import EscenaImg from "./Escena";
import { ambientesGaleria } from "@/data/edificio";

// Galería de ambientes. Las escenas son ilustraciones provisorias: se reemplazan por renders.
const DURACION = 6000;

export default function Ambientes() {
  const [i, setI] = useState(0);
  const [pausa, setPausa] = useState(false);
  const a = ambientesGaleria[i];

  useEffect(() => {
    if (pausa) return;
    const t = setTimeout(() => setI((i + 1) % ambientesGaleria.length), DURACION);
    return () => clearTimeout(t);
  }, [i, pausa]);

  return (
    <section id="ambientes" className="relative overflow-hidden bg-[#0b1322] py-24 text-white md:py-32">
      <div className="mx-auto grid max-w-[1400px] items-center gap-12 px-6 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] md:px-12">
        <div className="order-2 md:order-1">
          <div className="text-[11px] uppercase tracking-[0.3em] text-white/50">Ambientes</div>
          <div className="relative mt-4 h-[1.1em] font-serif text-6xl font-light italic md:text-[104px]">
            <AnimatePresence mode="wait">
              <motion.h2
                key={a.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-x-0 top-0 leading-none"
              >
                {a.nombre}
              </motion.h2>
            </AnimatePresence>
          </div>
          <AnimatePresence mode="wait">
            <motion.p
              key={a.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.15 } }}
              exit={{ opacity: 0 }}
              className="mt-6 max-w-sm text-[15px] leading-relaxed text-white/65"
            >
              {a.nota}
            </motion.p>
          </AnimatePresence>

          <div className="mt-12 max-w-sm border-t border-white/10" onMouseEnter={() => setPausa(true)} onMouseLeave={() => setPausa(false)}>
            {ambientesGaleria.map((x, k) => (
              <button
                key={x.id}
                onClick={() => setI(k)}
                className={`relative flex w-full items-center justify-between border-b border-white/10 py-4 text-left text-[14px] transition ${
                  k === i ? "text-white" : "text-white/45 hover:text-white/80"
                }`}
              >
                <span>{x.nombre}</span>
                <span className={`transition ${k === i ? "text-[#f0c58a]" : "opacity-0"}`}>→</span>
                {k === i && (
                  <motion.span
                    key={`${x.id}-${pausa}`}
                    className="absolute bottom-[-1px] left-0 h-px bg-[#f0c58a]"
                    initial={{ width: "0%" }}
                    animate={{ width: pausa ? "100%" : "100%" }}
                    transition={{ duration: pausa ? 0.3 : DURACION / 1000, ease: "linear" }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="relative order-1 aspect-[10/7] w-full overflow-hidden rounded-[3px] bg-black md:order-2 md:justify-self-end">
          <AnimatePresence initial={false}>
            <motion.div
              key={a.id}
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ opacity: { duration: 0.9 }, scale: { duration: DURACION / 1000 + 1, ease: "linear" } }}
              className="absolute inset-0"
            >
              <EscenaImg escena={a.id} className="h-full w-full" />
            </motion.div>
          </AnimatePresence>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 rounded-full bg-black/35 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-white/70 backdrop-blur">
            Render ilustrativo
          </div>
        </div>
      </div>
    </section>
  );
}
