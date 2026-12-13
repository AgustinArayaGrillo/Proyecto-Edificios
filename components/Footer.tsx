import { marca } from "@/data/edificio";

export default function Footer() {
  return (
    <footer className="overflow-hidden bg-[#f3efe7] text-[#1d1a15]">
      <div className="mx-auto flex max-w-[1400px] flex-wrap justify-between gap-6 px-6 pt-16 text-[13px] text-[#1d1a15]/60 md:px-12">
        <div>Planificamos · Construimos · Administramos · Financiamos</div>
        <div>Río Cuarto, Córdoba</div>
      </div>
      <div className="select-none px-4 font-serif text-[27vw] font-light italic leading-[0.95] tracking-tight pb-4 text-[#5f6b3b] md:px-8">
        {marca.nombre}
      </div>
    </footer>
  );
}
