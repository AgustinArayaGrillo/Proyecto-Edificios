"use client";

import { useState } from "react";
import { edificio, marca, tipologias } from "@/data/edificio";

// Por ahora el formulario arma un mensaje de WhatsApp. Próximo paso: guardar el lead
// en una base de datos y avisar por mail a la constructora.

export default function Contacto() {
  const [f, setF] = useState({ nombre: "", telefono: "", email: "", tipologia: tipologias[0].nombre, mensaje: "" });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.value });

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const txt = `Hola, soy ${f.nombre}. Me interesa ${f.tipologia} en ${edificio.nombre}.${f.mensaje ? " " + f.mensaje : ""} Tel: ${f.telefono} · ${f.email}`;
    window.open(`https://wa.me/${marca.whatsapp}?text=${encodeURIComponent(txt)}`, "_blank");
  };

  const input =
    "w-full border-b border-white/20 bg-transparent py-3 text-[15px] text-white placeholder:text-white/35 focus:border-[#f0c58a] focus:outline-none transition";

  return (
    <section id="contacto" className="bg-[#0b1322] py-24 text-white md:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-16 px-6 md:grid-cols-2 md:px-12">
        <div>
          <div className="text-[11px] uppercase tracking-[0.3em] text-white/50">Contacto</div>
          <h2 className="mt-4 font-serif text-5xl font-light leading-[1.05] md:text-6xl">
            Hablemos de tu <em className="text-[#f0c58a]">próximo hogar</em>
          </h2>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-white/60">
            Financiación propia, sin créditos bancarios ni trámites complicados. Dejanos tus datos y un asesor te contacta.
          </p>
          <div className="mt-10 space-y-1 text-[14px] text-white/70">
            <div>{edificio.direccion}</div>
            <div>{edificio.ciudad}</div>
          </div>
        </div>
        <form onSubmit={enviar} className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <input required placeholder="Nombre" className={input} value={f.nombre} onChange={set("nombre")} />
            <input required placeholder="Teléfono" className={input} value={f.telefono} onChange={set("telefono")} />
          </div>
          <input type="email" placeholder="Email" className={input} value={f.email} onChange={set("email")} />
          <select className={input + " [&>option]:text-black"} value={f.tipologia} onChange={set("tipologia")}>
            {tipologias.map((t) => (
              <option key={t.id}>{t.nombre}</option>
            ))}
          </select>
          <textarea rows={3} placeholder="Mensaje (opcional)" className={input + " resize-none"} value={f.mensaje} onChange={set("mensaje")} />
          <button className="mt-4 rounded-full bg-[#f0c58a] px-8 py-3.5 text-[13px] font-medium text-[#1a140d] transition hover:bg-white">
            Enviar consulta
          </button>
        </form>
      </div>
    </section>
  );
}
