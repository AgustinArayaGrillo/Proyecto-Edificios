# Torre Mafalda — prototipo web para desarrolladoras inmobiliarias

Landing interactiva de un edificio: torre con selector de pisos, plantas isométricas por tipología,
galería de ambientes, datos del emprendimiento y formulario de consulta.

Todo el contenido sale de `data/edificio.ts`: para otro edificio u otra constructora se cambia ese archivo.
Los valores marcados como DEMO (disponibilidad, superficies, WhatsApp) son de prueba.
Las ilustraciones del hero y la galería son provisorias y se reemplazan por renders.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # export estático en /out
```

Stack: Next.js 14 (App Router, export estático), Tailwind, Framer Motion.

## Renders de ambientes

Los renders de `public/render-*.jpg` salen de `render/escenas.py` (Blender, motor Cycles):

```bash
pip install bpy   # necesita Python 3.11
python render/escenas.py living "$PWD/public/render-living.jpg" 1440 64
```

Escenas disponibles: `living`, `cocina`, `dormitorio`, `balcon`. Son ilustrativas y se reemplazan por los renders finales.
