import type { Escena } from "@/data/edificio";

// Ilustración en perspectiva de un ambiente, con las terminaciones reales del edificio:
// porcelanato gris, paredes blancas, ventanales de piso a techo, cocina en roble con granito negro.
// Es provisoria: cada escena se reemplaza por un render cuando esté.

const W = 800;
const H = 560;
const BX0 = 230, BX1 = 570, BY0 = 110, BY1 = 370; // pared del fondo
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Piso: u = lateral (0 izq, 1 der), t = profundidad (0 adelante, 1 fondo)
const F = (u: number, t: number): [number, number] => [lerp(lerp(0, BX0, t), lerp(W, BX1, t), u), lerp(H, BY1, t)];
// Pared del fondo: u lateral, h altura (0 piso, 1 techo)
const B = (u: number, h: number): [number, number] => [lerp(BX0, BX1, u), lerp(BY1, BY0, h)];
// Paredes laterales: t profundidad, h altura
const L = (t: number, h: number): [number, number] => [lerp(0, BX0, t), lerp(lerp(H, BY1, t), lerp(0, BY0, t), h)];
const R = (t: number, h: number): [number, number] => [lerp(W, BX1, t), lerp(lerp(H, BY1, t), lerp(0, BY0, t), h)];
// Punto del piso levantado una altura en píxeles escalada por la profundidad
const up = ([x, y]: [number, number], t: number, px: number): [number, number] => [x, y - px * lerp(1, (BY1 - BY0) / H, t)];

const P = (...pts: [number, number][]) => pts.map((p) => p.join(",")).join(" ");

const C = {
  pared: "#f2f0ec",
  paredSombra: "#e3e0da",
  paredLuz: "#f8f6f2",
  techo: "#ebe8e2",
  piso: "#a9a8a4",
  pisoLinea: "rgba(255,255,255,0.18)",
  zocalo: "#5f5d59",
  roble: "#c49a6c",
  robleOsc: "#a77d52",
  granito: "#23252a",
  marco: "#dcdcd8",
};

function Ciudad({ x, y, w, h, id }: { x: number; y: number; w: number; h: number; id: string }) {
  // cielo de tarde + ciudad baja con algunas torres
  const edificios = Array.from({ length: 26 }, (_, i) => {
    const r = Math.abs(Math.sin(i * 12.9898 + id.length) * 43758.5453) % 1;
    const r2 = Math.abs(Math.sin(i * 78.233) * 12345.678) % 1;
    const bw = w / 18 + r2 * (w / 14);
    const bh = h * (0.12 + (i % 5 === 0 ? 0.35 : 0.1) * r + r2 * 0.08);
    return { bx: x + (i / 26) * w * 1.05 - 10, bw, bh, tono: 0.75 + r * 0.2 };
  });
  return (
    <g>
      <defs>
        <linearGradient id={`cielo-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fb6e3" />
          <stop offset="0.65" stopColor="#c9dcea" />
          <stop offset="1" stopColor="#f4d9b0" />
        </linearGradient>
        <clipPath id={`clip-${id}`}>
          <rect x={x} y={y} width={w} height={h} />
        </clipPath>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#cielo-${id})`} />
      <g clipPath={`url(#clip-${id})`}>
        <rect x={x} y={y + h * 0.78} width={w} height={h * 0.22} fill="#9aa59a" />
        {edificios.map((b, i) => (
          <rect key={i} x={b.bx} y={y + h * 0.82 - b.bh} width={b.bw} height={b.bh + h * 0.2} fill={`hsl(30, 8%, ${Math.round(b.tono * 100)}%)`} opacity={0.9} />
        ))}
      </g>
    </g>
  );
}

function VentanaLateral({ lado, t0, t1, id }: { lado: "L" | "R"; t0: number; t1: number; id: string }) {
  const S = lado === "L" ? L : R;
  const a = S(t0, 0.02), b = S(t1, 0.02), c = S(t1, 0.93), d = S(t0, 0.93);
  const xs = [a[0], b[0]];
  const minx = Math.min(...xs), maxx = Math.max(...xs);
  return (
    <g>
      <defs>
        <clipPath id={`v-${id}`}>
          <polygon points={P(a, b, c, d)} />
        </clipPath>
      </defs>
      <g clipPath={`url(#v-${id})`}>
        <Ciudad x={minx - 40} y={Math.min(c[1], d[1])} w={maxx - minx + 80} h={Math.max(a[1], b[1]) - Math.min(c[1], d[1])} id={id} />
      </g>
      <polygon points={P(a, b, c, d)} fill="none" stroke={C.marco} strokeWidth={7} />
      <line x1={S(t0, 0.36)[0]} y1={S(t0, 0.36)[1]} x2={S(t1, 0.36)[0]} y2={S(t1, 0.36)[1]} stroke={C.marco} strokeWidth={6} />
      <line x1={S((t0 + t1) / 2, 0.36)[0]} y1={S((t0 + t1) / 2, 0.36)[1]} x2={S((t0 + t1) / 2, 0.93)[0]} y2={S((t0 + t1) / 2, 0.93)[1]} stroke={C.marco} strokeWidth={5} />
    </g>
  );
}

function Cuarto({ fondoVentana, id }: { fondoVentana?: boolean; id: string }) {
  const tLines = [0.18, 0.34, 0.48, 0.6, 0.71, 0.8, 0.88, 0.95];
  return (
    <g>
      <polygon points={P([0, 0], [W, 0], B(1, 1), B(0, 1))} fill={C.techo} />
      <polygon points={P([0, 0], B(0, 1), B(0, 0), [0, H])} fill={C.paredSombra} />
      <polygon points={P([W, 0], B(1, 1), B(1, 0), [W, H])} fill={C.paredLuz} />
      <rect x={BX0} y={BY0} width={BX1 - BX0} height={BY1 - BY0} fill={C.pared} />
      {fondoVentana && (
        <g>
          <Ciudad x={B(0.06, 0)[0]} y={B(0, 0.94)[1]} w={B(0.94, 0)[0] - B(0.06, 0)[0]} h={B(0, 0.02)[1] - B(0, 0.94)[1]} id={id} />
          <rect x={B(0.06, 0)[0]} y={B(0, 0.94)[1]} width={B(0.94, 0)[0] - B(0.06, 0)[0]} height={B(0, 0.02)[1] - B(0, 0.94)[1]} fill="none" stroke={C.marco} strokeWidth={6} />
          {[0.36, 0.64].map((u) => (
            <line key={u} x1={B(u, 0)[0]} y1={B(0, 0.94)[1]} x2={B(u, 0)[0]} y2={B(0, 0.02)[1]} stroke={C.marco} strokeWidth={5} />
          ))}
          <line x1={B(0.06, 0)[0]} y1={B(0, 0.36)[1]} x2={B(0.94, 0)[0]} y2={B(0, 0.36)[1]} stroke={C.marco} strokeWidth={4} />
        </g>
      )}
      {/* piso de porcelanato */}
      <polygon points={P(F(0, 0), F(1, 0), F(1, 1), F(0, 1))} fill={C.piso} />
      {[0.2, 0.4, 0.6, 0.8].map((u) => (
        <line key={u} x1={F(u, 0)[0]} y1={F(u, 0)[1]} x2={F(u, 1)[0]} y2={F(u, 1)[1]} stroke={C.pisoLinea} strokeWidth={1.5} />
      ))}
      {tLines.map((t) => (
        <line key={t} x1={F(0, t)[0]} y1={F(0, t)[1]} x2={F(1, t)[0]} y2={F(1, t)[1]} stroke={C.pisoLinea} strokeWidth={1.5} />
      ))}
      {/* zócalos */}
      <line x1={BX0} y1={BY1} x2={BX1} y2={BY1} stroke={C.zocalo} strokeWidth={4} />
      <line x1={0} y1={H} x2={BX0} y2={BY1} stroke={C.zocalo} strokeWidth={5} />
      <line x1={W} y1={H} x2={BX1} y2={BY1} stroke={C.zocalo} strokeWidth={5} />
    </g>
  );
}

function Sol({ u0, u1, t0, t1, skew = 0.12 }: { u0: number; u1: number; t0: number; t1: number; skew?: number }) {
  return <polygon points={P(F(u0, t1), F(u1, t1), F(u1 + skew, t0), F(u0 + skew, t0))} fill="#fff6df" opacity={0.38} />;
}

function Living() {
  const sofaT0 = 0.72, sofaT1 = 0.9;
  return (
    <g>
      <Cuarto fondoVentana id="living" />
      <Sol u0={0.18} u1={0.62} t0={0.15} t1={0.7} />
      {/* alfombra */}
      <polygon points={P(F(0.22, 0.25), F(0.78, 0.25), F(0.74, 0.7), F(0.26, 0.7))} fill="#cdbfa6" />
      {/* sillón */}
      <polygon points={P(up(F(0.24, sofaT0), sofaT0, 60), up(F(0.76, sofaT0), sofaT0, 60), up(F(0.76, sofaT1), sofaT1, 60), up(F(0.24, sofaT1), sofaT1, 60))} fill="#8c9a86" />
      <polygon points={P(F(0.24, sofaT0), F(0.76, sofaT0), up(F(0.76, sofaT0), sofaT0, 60), up(F(0.24, sofaT0), sofaT0, 60))} fill="#6f7d6a" />
      <polygon points={P(up(F(0.24, sofaT1), sofaT1, 60), up(F(0.76, sofaT1), sofaT1, 60), up(F(0.76, sofaT1), sofaT1, 125), up(F(0.24, sofaT1), sofaT1, 125))} fill="#7e8c78" />
      {[0.38, 0.62].map((u) => (
        <rect key={u} x={up(F(u, 0.86), 0.86, 100)[0] - 26} y={up(F(u, 0.86), 0.86, 100)[1]} width={52} height={30} rx={6} fill="#e7dcc6" />
      ))}
      {/* mesa ratona */}
      <ellipse cx={F(0.5, 0.45)[0]} cy={up(F(0.5, 0.45), 0.45, 45)[1]} rx={95} ry={22} fill={C.roble} />
      <rect x={F(0.5, 0.45)[0] - 70} y={up(F(0.5, 0.45), 0.45, 45)[1]} width={140} height={26} fill={C.robleOsc} />
      <circle cx={F(0.46, 0.45)[0]} cy={up(F(0.5, 0.45), 0.45, 52)[1]} r={9} fill="#f0ece3" />
      {/* planta */}
      <rect x={F(0.08, 0.82)[0] - 16} y={F(0.08, 0.82)[1] - 40} width={32} height={40} fill="#e8e4dc" />
      {[[-18, -70, 26], [12, -88, 30], [-4, -110, 24], [20, -60, 20]].map(([dx, dy, r], i) => (
        <circle key={i} cx={F(0.08, 0.82)[0] + dx} cy={F(0.08, 0.82)[1] + dy} r={r} fill={i % 2 ? "#5e7a52" : "#6d8a5f"} />
      ))}
      {/* lámpara */}
      <line x1={F(0.9, 0.78)[0]} y1={F(0.9, 0.78)[1]} x2={F(0.9, 0.78)[0]} y2={F(0.9, 0.78)[1] - 170} stroke="#2b2b2b" strokeWidth={3} />
      <path d={`M ${F(0.9, 0.78)[0] - 28} ${F(0.9, 0.78)[1] - 150} L ${F(0.9, 0.78)[0] + 28} ${F(0.9, 0.78)[1] - 150} L ${F(0.9, 0.78)[0] + 16} ${F(0.9, 0.78)[1] - 190} L ${F(0.9, 0.78)[0] - 16} ${F(0.9, 0.78)[1] - 190} Z`} fill="#efe2c4" />
    </g>
  );
}

function Cocina() {
  const t = 0.97;
  const top = 0.36; // altura de la mesada sobre la pared del fondo
  return (
    <g>
      <Cuarto id="cocina" />
      <VentanaLateral lado="L" t0={0.2} t1={0.62} id="cocina-v" />
      <Sol u0={0.05} u1={0.35} t0={0.25} t1={0.7} skew={0.2} />
      {/* revestimiento */}
      <rect x={B(0.04, 0)[0]} y={B(0, 0.62)[1]} width={B(0.96, 0)[0] - B(0.04, 0)[0]} height={B(0, top)[1] - B(0, 0.62)[1]} fill="#f6f5f2" />
      {[0.2, 0.36, 0.52, 0.68, 0.84].map((u) => (
        <line key={u} x1={B(u, 0)[0]} y1={B(0, 0.62)[1]} x2={B(u, 0)[0]} y2={B(0, top)[1]} stroke="#e6e3dd" strokeWidth={1.5} />
      ))}
      {/* alacenas */}
      <rect x={B(0.04, 0)[0]} y={B(0, 0.95)[1]} width={B(0.96, 0)[0] - B(0.04, 0)[0]} height={B(0, 0.64)[1] - B(0, 0.95)[1]} fill={C.roble} />
      {[0.26, 0.5, 0.74].map((u) => (
        <line key={u} x1={B(u, 0)[0]} y1={B(0, 0.95)[1]} x2={B(u, 0)[0]} y2={B(0, 0.64)[1]} stroke={C.robleOsc} strokeWidth={2} />
      ))}
      <rect x={B(0.04, 0)[0]} y={B(0, 0.64)[1]} width={B(0.96, 0)[0] - B(0.04, 0)[0]} height={4} fill={C.robleOsc} />
      {/* bajo mesada: frente en la línea t, sube hasta la mesada */}
      <polygon points={P(F(0.08, t), F(0.92, t), [F(0.92, t)[0], B(0, top)[1] + 6], [F(0.08, t)[0], B(0, top)[1] + 6])} fill={C.roble} />
      {[0.3, 0.5, 0.7].map((u) => (
        <line key={u} x1={F(u, t)[0]} y1={F(u, t)[1]} x2={F(u, t)[0]} y2={B(0, top)[1] + 8} stroke={C.robleOsc} strokeWidth={2} />
      ))}
      {/* mesada de granito */}
      <polygon points={P([F(0.06, t)[0], B(0, top)[1] + 6], [F(0.94, t)[0], B(0, top)[1] + 6], [B(0.96, 0)[0], B(0, top)[1]], [B(0.04, 0)[0], B(0, top)[1]])} fill={C.granito} />
      <rect x={F(0.06, t)[0]} y={B(0, top)[1] + 6} width={F(0.94, t)[0] - F(0.06, t)[0]} height={7} fill="#15161a" />
      {/* bacha y grifería */}
      <rect x={B(0.36, 0)[0]} y={B(0, top)[1] + 1} width={B(0.6, 0)[0] - B(0.36, 0)[0]} height={4} fill="#b9bcc0" />
      <path d={`M ${B(0.48, 0)[0]} ${B(0, top)[1]} v -28 h 14`} stroke="#9a9ea3" strokeWidth={3} fill="none" />
      {/* banquetas */}
      {[0.38, 0.62].map((u) => {
        const [x, y] = F(u, 0.55);
        return (
          <g key={u}>
            <line x1={x - 14} y1={y} x2={x - 10} y2={y - 70} stroke="#2a2a2a" strokeWidth={3} />
            <line x1={x + 14} y1={y} x2={x + 10} y2={y - 70} stroke="#2a2a2a" strokeWidth={3} />
            <ellipse cx={x} cy={y - 72} rx={24} ry={8} fill={C.roble} />
          </g>
        );
      })}
    </g>
  );
}

function Dormitorio() {
  const t0 = 0.42, t1 = 0.98;
  const alto = 52;
  return (
    <g>
      <Cuarto id="dormitorio" />
      <VentanaLateral lado="L" t0={0.12} t1={0.55} id="dorm-v" />
      <Sol u0={0.0} u1={0.32} t0={0.1} t1={0.5} skew={0.22} />
      {/* placard blanco en pared derecha */}
      <polygon points={P(R(0.35, 0), R(0.95, 0), R(0.95, 0.88), R(0.35, 0.88))} fill="#fbfaf8" stroke="#d8d5cf" strokeWidth={2} />
      <line x1={R(0.65, 0)[0]} y1={R(0.65, 0)[1]} x2={R(0.65, 0.88)[0]} y2={R(0.65, 0.88)[1]} stroke="#cfccc6" strokeWidth={2} />
      {/* respaldo */}
      <rect x={B(0.26, 0)[0]} y={B(0, 0.42)[1]} width={B(0.74, 0)[0] - B(0.26, 0)[0]} height={B(0, 0)[1] - B(0, 0.42)[1]} fill={C.robleOsc} />
      {/* cama */}
      <polygon points={P(up(F(0.3, t0), t0, alto), up(F(0.7, t0), t0, alto), up(F(0.7, t1), t1, alto), up(F(0.3, t1), t1, alto))} fill="#f3efe7" />
      <polygon points={P(F(0.3, t0), F(0.7, t0), up(F(0.7, t0), t0, alto), up(F(0.3, t0), t0, alto))} fill="#e2dccf" />
      <polygon points={P(up(F(0.3, 0.42), 0.42, alto + 2), up(F(0.7, 0.42), 0.42, alto + 2), up(F(0.7, 0.62), 0.62, alto + 2), up(F(0.3, 0.62), 0.62, alto + 2))} fill="#b9a687" />
      {[0.4, 0.6].map((u) => {
        const [x, y] = up(F(u, 0.9), 0.9, alto + 10);
        return <rect key={u} x={x - 32} y={y - 6} width={64} height={22} rx={8} fill="#fbf9f4" />;
      })}
      {/* mesas de luz */}
      {[0.2, 0.8].map((u) => {
        const [x, y] = F(u, 0.95);
        return (
          <g key={u}>
            <rect x={x - 22} y={y - 34} width={44} height={34} fill={C.roble} />
            <circle cx={x} cy={y - 50} r={11} fill="#f1e3bf" />
          </g>
        );
      })}
    </g>
  );
}

function Bano() {
  return (
    <g>
      <Cuarto id="bano" />
      {/* revestimiento */}
      <rect x={BX0} y={B(0, 0.75)[1]} width={BX1 - BX0} height={B(0, 0)[1] - B(0, 0.75)[1]} fill="#e9ecea" />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1={B(i / 9, 0)[0]} y1={B(0, 0.75)[1]} x2={B(i / 9, 0)[0]} y2={BY1} stroke="#d8dcda" strokeWidth={1.2} />
      ))}
      {/* vanitory */}
      <rect x={B(0.25, 0)[0]} y={B(0, 0.38)[1]} width={B(0.75, 0)[0] - B(0.25, 0)[0]} height={34} fill={C.roble} />
      <rect x={B(0.25, 0)[0]} y={B(0, 0.38)[1] - 6} width={B(0.75, 0)[0] - B(0.25, 0)[0]} height={7} fill={C.granito} />
      <ellipse cx={B(0.5, 0)[0]} cy={B(0, 0.38)[1] - 10} rx={34} ry={8} fill="#fbfbfa" />
      {/* espejo */}
      <circle cx={B(0.5, 0)[0]} cy={B(0, 0.66)[1]} r={46} fill="#cfdde3" stroke="#d8c59f" strokeWidth={4} />
      {/* ducha con mampara */}
      <polygon points={P(R(0.45, 0), R(0.98, 0), R(0.98, 0.85), R(0.45, 0.85))} fill="#dfe8ea" />
      <polygon points={P(F(0.72, 0.45), F(0.72, 0.98), up(F(0.72, 0.98), 0.98, 260), up(F(0.72, 0.45), 0.45, 260))} fill="#cfe2e8" opacity={0.45} stroke="#c3d3d8" />
      <Sol u0={0.15} u1={0.45} t0={0.2} t1={0.6} />
      {/* planta */}
      <rect x={F(0.12, 0.9)[0] - 12} y={F(0.12, 0.9)[1] - 30} width={24} height={30} fill="#f3f1ec" />
      <circle cx={F(0.12, 0.9)[0]} cy={F(0.12, 0.9)[1] - 48} r={20} fill="#6d8a5f" />
    </g>
  );
}

function Balcon() {
  return (
    <g>
      <defs>
        <linearGradient id="cielo-balcon-full" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fb6e3" />
          <stop offset="1" stopColor="#f4d9b0" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#cielo-balcon-full)" />
      <Ciudad x={-20} y={80} w={W + 40} h={330} id="balcon" />
      {/* losa superior */}
      <polygon points={P([0, 0], [W, 0], [W, 46], [0, 46])} fill="#e6e2da" />
      {/* deck */}
      <polygon points={P([0, H], [W, H], [W, 372], [0, 372])} fill="#b59472" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1={0} y1={372 + i * i * 1.4 + i * 3} x2={W} y2={372 + i * i * 1.4 + i * 3} stroke="#9e7f60" strokeWidth={1.2} />
      ))}
      {/* baranda de vidrio */}
      <rect x={0} y={300} width={W} height={76} fill="#d6e7ee" opacity={0.35} />
      <line x1={0} y1={300} x2={W} y2={300} stroke="#d0d0cc" strokeWidth={5} />
      {[100, 300, 500, 700].map((x) => (
        <line key={x} x1={x} y1={300} x2={x} y2={376} stroke="#cfcfcb" strokeWidth={3} />
      ))}
      {/* pared lateral con parrilla */}
      <polygon points={P([W, 0], [W - 120, 46], [W - 120, 372], [W, H])} fill="#efece6" />
      <polygon points={P([W - 20, 160], [W - 105, 175], [W - 105, 330], [W - 20, 360])} fill="#3b3936" />
      <polygon points={P([W - 30, 260], [W - 100, 268], [W - 100, 290], [W - 30, 290])} fill="#1f1e1c" />
      {/* mesa y sillas */}
      <ellipse cx={330} cy={430} rx={70} ry={18} fill="#e9e4da" />
      <line x1={330} y1={432} x2={330} y2={490} stroke="#2a2a2a" strokeWidth={4} />
      {[210, 450].map((x) => (
        <g key={x}>
          <rect x={x - 28} y={420} width={56} height={44} rx={6} fill="#4c5a4c" />
          <rect x={x - 28} y={380} width={56} height={44} rx={6} fill="#5a6a5a" />
          <line x1={x - 22} y1={464} x2={x - 22} y2={505} stroke="#2a2a2a" strokeWidth={3} />
          <line x1={x + 22} y1={464} x2={x + 22} y2={505} stroke="#2a2a2a" strokeWidth={3} />
        </g>
      ))}
      {/* maceta */}
      <rect x={40} y={430} width={46} height={60} fill="#cfc8bb" />
      {[[63, 410, 30], [45, 395, 22], [82, 392, 24]].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 ? "#5e7a52" : "#6d8a5f"} />
      ))}
    </g>
  );
}

const ESCENAS: Record<Escena, () => JSX.Element> = { living: Living, cocina: Cocina, dormitorio: Dormitorio, bano: Bano, balcon: Balcon };

export default function RoomScene({ escena, className = "" }: { escena: Escena; className?: string }) {
  const Comp = ESCENAS[escena];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className={className}>
      <Comp />
    </svg>
  );
}
