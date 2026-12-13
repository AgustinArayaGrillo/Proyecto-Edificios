"use client";

import { motion } from "framer-motion";
import { edificio, otrosEdificios, tipologias } from "@/data/edificio";

const fade = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as const },
};

export default function Edificio() {
  const datos = [
    { v: `${edificio.pisos}`, l: "pisos" },
    { v: `${tipologias.length}`, l: "tipologías" },
    { v: "2019", l: "año de entrega" },
    { v: "Marconi", l: "1115, Río Cuarto" },
  ];

  return (
    <section id="edificio" className="bg-[#f3efe7] py-24 text-[#1d1a15] md:py-36">
      <div className="mx-auto max-w-[1400px] px-6 md:px-12">
        <motion.div {...fade} className="grid gap-12 md:grid-cols-[1fr_1.2fr]">
          <h2 className="font-serif text-5xl font-light leading-[1.05] md:text-7xl">
            El <em>emprendimiento</em>
            <br />
            en números
          </h2>
          <div className="self-end">
            <p className="max-w-lg text-[16px] leading-relaxed text-[#1d1a15]/70">{edificio.descripcion}</p>
            <p className="mt-4 text-[12px] uppercase tracking-[0.2em] text-[#1d1a15]/45">
              Proyecto: {edificio.arquitectura} · {edificio.usos}
            </p>
          </div>
        </motion.div>

        <div className="mt-20 grid grid-cols-2 border-t border-[#1d1a15]/15 md:grid-cols-4">
          {datos.map((d, i) => (
            <motion.div
              key={d.l}
              {...fade}
              transition={{ ...fade.transition, delay: i * 0.1 }}
              className="border-b border-[#1d1a15]/15 py-10 pr-6 md:border-b-0 md:border-r md:pl-6 md:first:pl-0 md:last:border-r-0"
            >
              <div className="font-serif text-6xl font-light md:text-7xl">{d.v}</div>
              <div className="mt-3 text-[11px] uppercase tracking-[0.25em] text-[#1d1a15]/50">{d.l}</div>
            </motion.div>
          ))}
        </div>

        <motion.div {...fade} className="mt-32">
          <div className="flex items-end justify-between">
            <h3 className="font-serif text-4xl font-light md:text-5xl">
              Más edificios <em>Mafalda</em>
            </h3>
            <span className="hidden text-[12px] text-[#1d1a15]/50 md:block">{otrosEdificios.length} proyectos en Río Cuarto</span>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
            {otrosEdificios.map((n, i) => (
              <a
                key={n}
                href="#"
                className="group relative aspect-[4/5] overflow-hidden rounded-[3px]"
                style={{ background: `linear-gradient(${150 + i * 9}deg, #2b3446 0%, #6d5f52 60%, #c79a6a 100%)` }}
              >
                <div className="absolute bottom-0 left-1/2 h-[70%] w-[34%] -translate-x-1/2 bg-[#1b1a1c]/70 transition duration-700 group-hover:h-[76%]">
                  <div className="grid h-full grid-cols-3 gap-[3px] p-2 opacity-60">
                    {Array.from({ length: 30 }, (_, k) => (
                      <div key={k} className={(k * 7 + i) % 5 < 2 ? "bg-[#f3c27d]/70" : "bg-white/5"} />
                    ))}
                  </div>
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-16">
                  <div className="font-serif text-2xl text-white">{n}</div>
                  <div className="mt-1 text-[11px] uppercase tracking-[0.2em] text-white/60 transition group-hover:text-[#f0c58a]">Ver proyecto →</div>
                </div>
              </a>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
