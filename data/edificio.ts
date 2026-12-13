// Datos del edificio. Para usar la plataforma con otra constructora o con otro
// edificio, se cambia este archivo (más adelante: un panel o un CMS).
// Lo marcado como DEMO son valores inventados para el prototipo.

export type Room = {
  name: string;
  x: number; // metros
  y: number;
  w: number;
  d: number;
  tipo?: "interior" | "balcon" | "agua";
  muebles?: { x: number; y: number; w: number; d: number; h: number }[];
};

export type Tipologia = {
  id: string;
  nombre: string;
  subtitulo: string;
  m2Cubiertos: number;
  m2Totales: number;
  dormitorios: number;
  banos: number;
  pisos: string;
  caracteristicas: string[];
  ambientes: Room[];
};

export type Piso = {
  numero: number;
  tipologia: string;
  tipologiaId: string; // qué planta se muestra al hacer zoom
  unidades: number;
  disponibles: number;
};

export const marca = {
  nombre: "Mafalda",
  lema: "Que tus sueños lleguen a lo más alto",
  whatsapp: "5493580000000", // DEMO: reemplazar por el número real
};

export const edificio = {
  nombre: "Torre Mafalda",
  direccion: "Av. Guillermo Marconi 1115",
  ciudad: "Río Cuarto, Córdoba",
  pisos: 24, // según el render; confirmar con la constructora
  obra: "2015 — 2019",
  estado: "Entregado",
  arquitectura: "Tacite · Molina Arquitectas",
  usos: "Viviendas, cocheras y locales",
  descripcion:
    "Una torre blanca sobre Avenida Marconi, con vistas abiertas a toda la ciudad y al horizonte de la llanura. Departamentos pensados para la luz, balcones amplios y una terraza que mira al atardecer de Río Cuarto.",
};

const living = { x: 0.6, y: 0.6, w: 2.2, d: 0.9, h: 0.45 };

export const tipologias: Tipologia[] = [
  {
    id: "1d",
    nombre: "Departamento 1 dormitorio",
    subtitulo: "Unidades A y D",
    m2Cubiertos: 48,
    m2Totales: 56,
    dormitorios: 1,
    banos: 1,
    pisos: "1° al 22°",
    caracteristicas: ["Cocina integrada", "Balcón al frente", "Placard completo", "Preinstalación de aire"],
    ambientes: [
      { name: "Living comedor", x: 0, y: 0, w: 5, d: 4.2, muebles: [living, { x: 3, y: 2.4, w: 1.4, d: 0.9, h: 0.75 }] },
      { name: "Cocina", x: 5, y: 0, w: 2.6, d: 2.4, muebles: [{ x: 0.1, y: 0.1, w: 2.4, d: 0.6, h: 0.9 }] },
      { name: "Baño", x: 5, y: 2.4, w: 2.6, d: 1.8, muebles: [{ x: 0.1, y: 0.1, w: 0.9, d: 1.6, h: 0.5 }] },
      { name: "Dormitorio", x: 0, y: 4.2, w: 4.2, d: 3.4, muebles: [{ x: 0.8, y: 0.5, w: 1.6, d: 2, h: 0.5 }] },
      { name: "Vestidor", x: 4.2, y: 4.2, w: 3.4, d: 3.4, muebles: [{ x: 0.1, y: 0.1, w: 3.2, d: 0.6, h: 2 }] },
      { name: "Balcón", x: -1.6, y: 0, w: 1.6, d: 7.6, tipo: "balcon" },
    ],
  },
  {
    id: "2d",
    nombre: "Departamento 2 dormitorios",
    subtitulo: "Unidades B y C",
    m2Cubiertos: 74,
    m2Totales: 86,
    dormitorios: 2,
    banos: 2,
    pisos: "1° al 22°",
    caracteristicas: ["Suite con baño privado", "Balcón con parrilla", "Lavadero independiente", "Cochera opcional"],
    ambientes: [
      { name: "Living comedor", x: 0, y: 0, w: 6, d: 4.5, muebles: [living, { x: 3.6, y: 2.6, w: 1.6, d: 1, h: 0.75 }] },
      { name: "Cocina", x: 6, y: 0, w: 3, d: 3, muebles: [{ x: 0.1, y: 0.1, w: 2.8, d: 0.6, h: 0.9 }, { x: 0.8, y: 1.5, w: 1.4, d: 0.8, h: 0.9 }] },
      { name: "Lavadero", x: 6, y: 3, w: 3, d: 1.5 },
      { name: "Suite", x: 0, y: 4.5, w: 4, d: 3.8, muebles: [{ x: 0.8, y: 0.6, w: 1.8, d: 2.1, h: 0.5 }] },
      { name: "Baño suite", x: 4, y: 4.5, w: 2, d: 2, muebles: [{ x: 0.1, y: 0.1, w: 1.8, d: 0.8, h: 0.5 }] },
      { name: "Baño", x: 4, y: 6.5, w: 2, d: 1.8 },
      { name: "Dormitorio", x: 6, y: 4.5, w: 3, d: 3.8, muebles: [{ x: 0.6, y: 0.6, w: 1.2, d: 2, h: 0.5 }] },
      { name: "Balcón", x: -1.8, y: 0, w: 1.8, d: 8.3, tipo: "balcon", muebles: [{ x: 0.3, y: 0.4, w: 1, d: 1.4, h: 0.9 }] },
    ],
  },
  {
    id: "ph",
    nombre: "Penthouse",
    subtitulo: "Pisos 23 y 24",
    m2Cubiertos: 132,
    m2Totales: 190,
    dormitorios: 3,
    banos: 3,
    pisos: "23° y 24°",
    caracteristicas: ["Terraza con piscina", "Vista 360° de la ciudad", "Parrilla y solárium", "Dos cocheras"],
    ambientes: [
      { name: "Living comedor", x: 0, y: 0, w: 7, d: 5, muebles: [{ x: 0.6, y: 0.6, w: 2.8, d: 1, h: 0.45 }, { x: 4.4, y: 2.8, w: 2, d: 1, h: 0.75 }] },
      { name: "Cocina", x: 7, y: 0, w: 3.5, d: 3.2, muebles: [{ x: 0.1, y: 0.1, w: 3.3, d: 0.6, h: 0.9 }, { x: 1, y: 1.6, w: 1.6, d: 0.9, h: 0.9 }] },
      { name: "Toilette", x: 7, y: 3.2, w: 3.5, d: 1.8 },
      { name: "Suite", x: 0, y: 5, w: 4.4, d: 4, muebles: [{ x: 1, y: 0.7, w: 2, d: 2.1, h: 0.5 }] },
      { name: "Baño", x: 4.4, y: 5, w: 2.2, d: 4, muebles: [{ x: 0.2, y: 2, w: 1.7, d: 0.8, h: 0.55 }] },
      { name: "Dormitorio", x: 6.6, y: 5, w: 3.9, d: 4, muebles: [{ x: 1, y: 0.7, w: 1.4, d: 2, h: 0.5 }] },
      { name: "Terraza", x: -4.5, y: 0, w: 4.5, d: 9, tipo: "balcon", muebles: [{ x: 0.4, y: 6.4, w: 0.7, d: 1.9, h: 0.35 }, { x: 1.4, y: 6.4, w: 0.7, d: 1.9, h: 0.35 }] },
      { name: "Piscina", x: -4, y: 0.6, w: 3.2, d: 5, tipo: "agua" },
    ],
  },
];

// DEMO: disponibilidad por piso
export const pisos: Piso[] = Array.from({ length: edificio.pisos }, (_, i) => {
  const numero = i + 1;
  const ph = numero > edificio.pisos - 2;
  const unidades = ph ? 1 : 4;
  const disponibles = ph ? (numero === edificio.pisos ? 1 : 0) : [0, 1, 2, 1, 0, 3][numero % 6];
  return { numero, tipologia: ph ? "Penthouse" : "1 y 2 dormitorios", tipologiaId: ph ? "ph" : "2d", unidades, disponibles };
});

// Ambientes de la galería. Cada uno se dibuja con <RoomScene /> hasta tener renders.
export type Escena = "living" | "cocina" | "dormitorio" | "bano" | "balcon";
export const ambientesGaleria: { id: Escena; nombre: string; nota: string }[] = [
  { id: "living", nombre: "Living", nota: "Luz de tarde y ventanales de piso a techo" },
  { id: "cocina", nombre: "Cocina", nota: "Muebles en roble y mesada de granito negro" },
  { id: "dormitorio", nombre: "Dormitorio", nota: "En esquina, con placard completo" },
  { id: "balcon", nombre: "Balcón", nota: "Parrilla y vista abierta a la ciudad" },
];

// Qué escena corresponde a cada ambiente de la planta (los que no figuran no se abren).
export function escenaDe(ambiente: string): Escena | null {
  if (/Living/.test(ambiente)) return "living";
  if (/Cocina/.test(ambiente)) return "cocina";
  if (/Suite|Dormitorio/.test(ambiente)) return "dormitorio";
  if (/Baño|Toilette/.test(ambiente)) return "bano";
  if (/Balcón|Terraza|Piscina/.test(ambiente)) return "balcon";
  return null;
}

export const otrosEdificios = [
  "Mafalda I", "Mafalda II", "Mafalda III", "Mafalda IV", "Mafalda V", "Mafalda VI",
  "Mafalda VII", "Mafalda VIII", "Juan XXIII", "Mafalda Palace", "Mafalda Family",
];
