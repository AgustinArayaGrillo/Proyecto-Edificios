import type { Escena } from "@/data/edificio";

// Renders 3D de cada ambiente (Blender / Cycles), generados con /render/escenas.py.
// Para reemplazarlos por renders finales, alcanza con pisar estos archivos en /public.
const RENDERS: Record<Escena, string> = {
  living: "render-living.jpg",
  cocina: "render-cocina.jpg",
  dormitorio: "render-dormitorio.jpg",
  balcon: "render-balcon.jpg",
};

export default function EscenaImg({ escena, className = "" }: { escena: Escena; className?: string }) {
  return <img src={RENDERS[escena]} alt="" draggable={false} className={`object-cover ${className}`} />;
}
