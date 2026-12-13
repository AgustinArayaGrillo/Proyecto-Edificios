"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ambientesGaleria } from "@/data/edificio";

// Galería de ambientes. Cada escena es un placeholder: va el render final de cada ambiente.

export default function Ambientes() {
  const [i, setI] = useState(0);
  const a = ambientesGaleria[i];

  useEffect(() => {
    const t = setTimeout(() => setI((i + 1) % ambientesGaleria.length), 6000);
    return () => clearTimeout(t);
  }, [i]);

  const [c0, c1, c2] = a.paleta;

  return (
    <section id="ambientes" className="relative h-[90svh] min-h-[600px] overflow-hidden bg-black text-white">
      <AnimatePresence>
        <motion.div
          key={a.id}
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ opacity: { duration: 1 }, scale: { duration: 7, ease: "linear" } }}
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse at 75% 30%, ${c2}cc 0%, transparent 45%), radial-gradient(ellipse at 20% 90%, ${c1} 0%, transparent 60%), linear-gradient(160deg, ${c1} 0%, ${c0} 70%)`,
          }}
        >
          {/* ventanal */}
          <div className="absolute right-[8%] top-[12%] grid h-[58%] w-[42%] grid-cols-3 gap-2 opacity-60">
            {[0, 1, 2].map((k) => (
              <div key={k} className="border border-white/20" style={{ background: `linear-gradient(180deg, ${c2}55, transparent)` }} />
            ))}
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-[30%]" style={{ background: `linear-gradient(0deg, ${c0}, transparent)` }} />
        </motion.div>
      </AnimatePresence>

      <div className="absolute right-6 top-6 rounded-full border border-white/20 bg-black/30 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-white/60 backdrop-blur md:right-12 md:top-10">
        Render ilustrativo
      </div>

      <div className="relative z-10 mx-auto flex h-full max-w-[1400px] flex-col justify-end px-6 pb-10 md:px-12 md:pb-14">
        <AnimatePresence mode="wait">
          <motion.div key={a.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.6 }}>
            <div className="text-[11px] uppercase tracking-[0.3em] text-white/60">{a.nota}</div>
            <h2 className="mt-2 font-serif text-6xl font-light italic md:text-[120px] md:leading-[0.95]">{a.nombre}</h2>
          </motion.div>
        </AnimatePresence>
        <div className="mt-10 flex flex-wrap gap-2">
          {ambientesGaleria.map((x, k) => (
            <button
              key={x.id}
              onClick={() => setI(k)}
              className={`relative overflow-hidden rounded-full border px-5 py-2 text-[12px] transition ${
                k === i ? "border-white bg-white text-black" : "border-white/30 text-white/80 hover:border-white"
              }`}
            >
              {x.nombre}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
