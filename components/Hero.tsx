"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { edificio, marca, pisos } from "@/data/edificio";

// Ilustración vectorial provisoria: se reemplaza por el render nocturno de la torre.

const W = 1600;
const H = 900;
const GROUND = 840;
const PB = 46;
const FH = 36;
const TX = 930; // borde izquierdo de la torre
const TW = 190;
const SIDE = 58;

function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const floorY = (n: number) => GROUND - PB - n * FH;

export default function Hero() {
  const [sel, setSel] = useState(10);
  const piso = pisos[sel - 1];

  const city = useMemo(() => {
    const r = rand(7);
    const b: { x: number; w: number; h: number; lit: { x: number; y: number; o: number }[] }[] = [];
    let x = -20;
    while (x < W) {
      const w = 50 + r() * 110;
      const near = x > TX - 260 && x < TX + TW + SIDE + 120;
      const h = (near ? 120 : 150) + r() * (near ? 180 : 330);
      const lit = [];
      for (let yy = GROUND - h + 14; yy < GROUND - 20; yy += 16)
        for (let xx = x + 8; xx < x + w - 10; xx += 14) if (r() < 0.18) lit.push({ x: xx, y: yy, o: 0.3 + r() * 0.6 });
      b.push({ x, w, h, lit });
      x += w + 6 + r() * 20;
    }
    return b;
  }, []);

  const windows = useMemo(() => {
    const r = rand(3);
    return Array.from({ length: 18 }, () => Array.from({ length: 5 }, () => r()));
  }, []);

  const cardY = floorY(sel) + FH / 2;

  return (
    <section className="relative h-[100svh] min-h-[680px] w-full overflow-hidden bg-[#0a1220]">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#07101e" />
            <stop offset="0.45" stopColor="#1d2a44" />
            <stop offset="0.75" stopColor="#5a4a5c" />
            <stop offset="0.92" stopColor="#c97b4e" />
            <stop offset="1" stopColor="#e7a35e" />
          </linearGradient>
          <radialGradient id="sun" cx="0.3" cy="0.95" r="0.5">
            <stop offset="0" stopColor="#ffbf73" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ffbf73" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="front" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#2a2622" />
            <stop offset="1" stopColor="#3b342c" />
          </linearGradient>
          <linearGradient id="fade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#07101e" stopOpacity="0.85" />
            <stop offset="0.55" stopColor="#07101e" stopOpacity="0" />
          </linearGradient>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        <rect width={W} height={H} fill="url(#sky)" />
        <rect width={W} height={H} fill="url(#sun)" />

        {city.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={GROUND - b.h} width={b.w} height={b.h} fill="#111a28" />
            {b.lit.map((l, j) => (
              <rect key={j} x={l.x} y={l.y} width={6} height={8} fill="#f3c27d" opacity={l.o * 0.6} />
            ))}
          </g>
        ))}

        {/* torre: lateral */}
        <polygon
          points={`${TX + TW},${floorY(18) - 30} ${TX + TW + SIDE},${floorY(18) - 18} ${TX + TW + SIDE},${GROUND} ${TX + TW},${GROUND}`}
          fill="#1a1714"
        />
        {/* torre: frente */}
        <rect x={TX} y={floorY(18) - 30} width={TW} height={GROUND - floorY(18) + 30} fill="url(#front)" />
        {/* planta baja */}
        <rect x={TX + 6} y={GROUND - PB + 6} width={TW - 12} height={PB - 6} fill="#f4c886" opacity={0.85} />
        <rect x={TX} y={GROUND - PB} width={TW} height={5} fill="#c9b79c" />

        {Array.from({ length: 18 }, (_, i) => {
          const n = i + 1;
          const y = floorY(n);
          const ph = n >= 17;
          return (
            <g key={n} className="cursor-pointer" onMouseEnter={() => setSel(n)} onClick={() => setSel(n)}>
              <rect x={TX - 14} y={y} width={TW + SIDE + 14} height={FH} fill="transparent" />
              {windows[i].map((v, k) => {
                const ww = (TW - 16) / 5;
                return (
                  <rect
                    key={k}
                    x={TX + 8 + k * ww + 2}
                    y={y + 7}
                    width={ww - 4}
                    height={FH - 12}
                    fill={v < 0.55 ? "#f6c47f" : "#2f3a4a"}
                    opacity={v < 0.55 ? 0.35 + v : 0.9}
                  />
                );
              })}
              <rect x={TX + TW + 8} y={y + 9} width={SIDE - 16} height={FH - 14} fill={windows[i][0] < 0.4 ? "#d9a564" : "#20262f"} opacity={0.7} />
              {/* losa / balcón */}
              <rect x={TX - (ph ? 10 : 8)} y={y + FH - 4} width={TW + (ph ? 20 : 16)} height={4} fill="#d7cbb6" />
              <rect x={TX - 8} y={y + FH - 13} width={TW + 16} height={9} fill="#9fb7c4" opacity={0.18} />
            </g>
          );
        })}
        {/* coronamiento */}
        <rect x={TX - 10} y={floorY(18) - 30} width={TW + 20} height={8} fill="#d7cbb6" />
        <rect x={TX + 40} y={floorY(18) - 52} width={TW - 80} height={22} fill="#2a2622" />

        {/* piso seleccionado */}
        <motion.g animate={{ y: floorY(sel) }} initial={false} transition={{ type: "spring", stiffness: 260, damping: 30 }}>
          <rect x={TX - 14} y={0} width={TW + SIDE + 14} height={FH} fill="#f0b766" opacity={0.25} filter="url(#glow)" />
          <rect x={TX - 14} y={0} width={TW + SIDE + 14} height={FH} fill="none" stroke="#f3c98a" strokeWidth={2} />
          <line x1={TX + TW + SIDE} y1={FH / 2} x2={TX + TW + SIDE + 70} y2={FH / 2} stroke="#f3c98a" strokeWidth={1.5} />
        </motion.g>

        {/* árboles */}
        {Array.from({ length: 40 }, (_, i) => {
          const r = rand(i + 11);
          const x = i * 42 + r() * 20;
          const s = 24 + r() * 30;
          return <circle pointerEvents="none" key={i} cx={x} cy={GROUND + 18 - r() * 10} r={s} fill={i % 2 ? "#0c1712" : "#0f1d16"} />;
        })}
        <rect x={0} y={GROUND + 20} width={W} height={H - GROUND} fill="#0a120e" />
        <rect width={W} height={H} fill="url(#fade)" pointerEvents="none" />

        {/* ficha del piso */}
        <foreignObject x={TX + TW + SIDE + 70} y={cardY - 80} width={220} height={170}>
          <AnimatePresence mode="wait">
            <motion.div
              key={sel}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.18 }}
              className="h-full rounded-[3px] border border-white/15 bg-[#0d1626]/80 p-4 text-white backdrop-blur-md"
            >
              <div className="text-[10px] uppercase tracking-[0.25em] text-white/50">Piso</div>
              <div className="font-serif text-[44px] leading-none">{sel}°</div>
              <div className="mt-2 text-[12px] text-white/80">{piso.tipologia}</div>
              <div className="mt-1 text-[12px] text-white/60">
                {piso.unidades} {piso.unidades === 1 ? "unidad" : "unidades"} ·{" "}
                <span className={piso.disponibles ? "text-[#f3c98a]" : "text-white/40"}>
                  {piso.disponibles ? `${piso.disponibles} disponible${piso.disponibles > 1 ? "s" : ""}` : "vendido"}
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </foreignObject>
      </svg>

      <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1400px] flex-col justify-end px-6 pb-20 md:px-12 md:pb-28">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.2 }} className="pointer-events-auto max-w-xl">
          <div className="mb-5 text-[11px] uppercase tracking-[0.3em] text-white/60">
            {edificio.direccion} · {edificio.ciudad}
          </div>
          <h1 className="font-serif text-5xl font-light leading-[1.02] text-white md:text-7xl">
            {edificio.pisos} pisos, <em className="text-[#f0c58a]">una ciudad</em> a tus pies.
          </h1>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-white/70">{marca.lema}. Pasá el mouse por la torre para ver cada piso.</p>
          <div className="mt-8 flex gap-3">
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
