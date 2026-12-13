"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import IsoPlan from "./IsoPlan";
import { tipologias } from "@/data/edificio";

export default function Tipologias() {
  const [id, setId] = useState(tipologias[1].id);
  const t = tipologias.find((x) => x.id === id)!;

  return (
    <section id="tipologias" className="relative overflow-hidden bg-[radial-gradient(ellipse_at_30%_40%,#1c2a44_0%,#0b1322_60%)] py-24 text-white md:py-32">
      <div className="mx-auto max-w-[1400px] px-6 md:px-12">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="text-[11px] uppercase tracking-[0.3em] text-white/50">Tipologías</div>
            <h2 className="mt-4 font-serif text-4xl font-light md:text-6xl">
              Elegí cómo <em className="text-[#f0c58a]">querés vivir</em>
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {tipologias.map((x) => (
              <button
                key={x.id}
                onClick={() => setId(x.id)}
                className={`rounded-full border px-5 py-2.5 text-[12px] tracking-wide transition ${
                  x.id === id ? "border-[#f0c58a] bg-[#f0c58a] text-[#1a140d]" : "border-white/20 text-white/70 hover:border-white/60"
                }`}
              >
                {x.id === "ph" ? "Penthouse" : `${x.dormitorios} dormitorio${x.dormitorios > 1 ? "s" : ""}`}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-14 grid items-center gap-10 lg:grid-cols-[1.6fr_1fr]">
          <AnimatePresence mode="wait">
            <motion.div
              key={id}
              initial={{ opacity: 0, y: 30, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.98 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <IsoPlan rooms={t.ambientes} />
            </motion.div>
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.aside
              key={id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.35, delay: 0.05 }}
              className="rounded-[4px] border border-white/10 bg-white/[0.04] p-8 backdrop-blur"
            >
              <div className="text-[11px] uppercase tracking-[0.25em] text-white/50">{t.subtitulo}</div>
              <h3 className="mt-2 font-serif text-3xl italic">{t.nombre}</h3>
              <div className="mt-6 grid grid-cols-3 border-y border-white/10 py-5 text-center">
                <Dato v={`${t.m2Totales}`} l="m² totales" />
                <Dato v={`${t.dormitorios}`} l={t.dormitorios > 1 ? "dormitorios" : "dormitorio"} />
                <Dato v={`${t.banos}`} l={t.banos > 1 ? "baños" : "baño"} />
              </div>
              <p className="mt-5 text-[13px] text-white/60">
                {t.m2Cubiertos} m² cubiertos · Pisos {t.pisos}
              </p>
              <ul className="mt-5 space-y-2.5">
                {t.caracteristicas.map((c) => (
                  <li key={c} className="flex items-center gap-3 text-[14px] text-white/85">
                    <span className="h-px w-4 bg-[#f0c58a]" />
                    {c}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex gap-3">
                <a href="#contacto" className="flex-1 rounded-full bg-[#f0c58a] py-3 text-center text-[13px] font-medium text-[#1a140d] transition hover:bg-white">
                  Consultar esta unidad
                </a>
                <button className="rounded-full border border-white/25 px-5 text-[13px] text-white/80 transition hover:border-white">Plano PDF</button>
              </div>
            </motion.aside>
          </AnimatePresence>
        </div>
        <p className="mt-8 text-[11px] text-white/35">Pasá el mouse por los ambientes. Planta ilustrativa, medidas aproximadas.</p>
      </div>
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
