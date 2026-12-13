"use client";

import { useEffect, useState } from "react";
import { marca } from "@/data/edificio";

export default function Nav() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition duration-500 ${solid ? "bg-[#0b1322]/85 backdrop-blur-md" : ""}`}>
      <nav className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-6 text-white md:h-20 md:px-12">
        <a href="#" className="flex items-baseline gap-2">
          <span className="font-serif text-2xl italic">{marca.nombre}</span>
          <span className="text-[10px] uppercase tracking-[0.3em] text-white/50">Edificios</span>
        </a>
        <div className="hidden items-center gap-8 text-[13px] text-white/70 md:flex">
          <a href="#tipologias" className="hover:text-white">Departamentos</a>
          <a href="#ambientes" className="hover:text-white">Ambientes</a>
          <a href="#edificio" className="hover:text-white">El edificio</a>
          <a href="#contacto" className="rounded-full border border-white/30 px-5 py-2 text-white hover:border-white">Consultar</a>
        </div>
      </nav>
    </header>
  );
}
