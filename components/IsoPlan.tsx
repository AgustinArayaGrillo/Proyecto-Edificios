"use client";

import { useState } from "react";
import { escenaDe, type Room } from "@/data/edificio";

// Planta isométrica generada a partir de los ambientes (en metros).
// Cuando haya renders reales de planta, este componente se puede reemplazar por una imagen.

const S = 30; // px por metro
const C = Math.cos(Math.PI / 6);

const iso = (x: number, y: number, z = 0): [number, number] => [(x - y) * C * S, (x + y) * 0.5 * S - z * S];
const pts = (p: [number, number, number][]) => p.map(([x, y, z]) => iso(x, y, z).join(",")).join(" ");

type Box = { x0: number; y0: number; z0: number; x1: number; y1: number; z1: number; top: string; fx: string; fy: string; o?: number };

const WALL = 0.12;
const WALL_H = 1.1;

const humedo = (n: string) => /Baño|Cocina|Lavadero|Toilette/.test(n);

function floorColor(r: Room) {
  if (r.tipo === "agua") return "#5cc4d4";
  if (r.tipo === "balcon") return "#b59472"; // deck
  return humedo(r.name) ? "#d9dad8" : "#c4c3bf"; // porcelanato gris
}

function wallsFor(r: Room): Box[] {
  const { x, y, w, d } = r;
  if (r.tipo === "agua") return [];
  const glass = r.tipo === "balcon";
  const h = glass ? 0.55 : WALL_H;
  const col = glass
    ? { top: "#cfe6ee", fx: "#9cc3d1", fy: "#b4d4df", o: 0.55 }
    : { top: "#f6f2eb", fx: "#c9bfb0", fy: "#e0d8cb", o: 1 };
  const t = WALL;
  const edges: Box[] = [
    { x0: x, y0: y, z0: 0, x1: x + w, y1: y + t, z1: h, ...col }, // fondo
    { x0: x, y0: y, z0: 0, x1: x + t, y1: y + d, z1: h, ...col }, // izquierda
  ];
  // Los bordes de adelante se dibujan más bajos para poder ver el interior.
  const fh = glass ? h : 0.35;
  edges.push({ x0: x, y0: y + d - t, z0: 0, x1: x + w, y1: y + d, z1: fh, ...col });
  if (!glass) edges.push({ x0: x + w - t, y0: y, z0: 0, x1: x + w, y1: y + d, z1: fh, ...col });
  return edges;
}

const MUEBLE = [
  { top: "#9a8a74", fx: "#6f6252", fy: "#857561" },
  { top: "#f1ece4", fx: "#bfb6a8", fy: "#d8d0c3" },
  { top: "#6b7a5a", fx: "#4b5640", fy: "#5b6a4c" },
];

function BoxShape({ b }: { b: Box }) {
  const { x0, y0, z0, x1, y1, z1 } = b;
  return (
    <g opacity={b.o ?? 1}>
      <polygon points={pts([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]])} fill={b.fx} />
      <polygon points={pts([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]])} fill={b.fy} />
      <polygon points={pts([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]])} fill={b.top} />
    </g>
  );
}

type Props = {
  rooms: Room[];
  // Si se pasa, los ambientes con escena se pueden clickear. fx/fy: centro del ambiente
  // como fracción del dibujo (para hacer zoom hacia ese punto).
  onSelect?: (room: Room, fx: number, fy: number) => void;
};

export default function IsoPlan({ rooms, onSelect }: Props) {
  const [hover, setHover] = useState<string | null>(null);

  const minx = Math.min(...rooms.map((r) => r.x));
  const miny = Math.min(...rooms.map((r) => r.y));
  const maxx = Math.max(...rooms.map((r) => r.x + r.w));
  const maxy = Math.max(...rooms.map((r) => r.y + r.d));

  const boxes: Box[] = [];
  rooms.forEach((r, i) => {
    boxes.push(...wallsFor(r));
    r.muebles?.forEach((m, j) =>
      boxes.push({ x0: r.x + m.x, y0: r.y + m.y, z0: 0, x1: r.x + m.x + m.w, y1: r.y + m.y + m.d, z1: m.h, ...MUEBLE[(i + j) % 3] })
    );
  });
  boxes.sort((a, b) => a.x0 + a.x1 + a.y0 + a.y1 - (b.x0 + b.x1 + b.y0 + b.y1) || a.z1 - b.z1);

  const corners = [iso(minx, maxy, -0.4), iso(maxx, miny, -0.4), iso(minx, miny, 2.2), iso(maxx, maxy, -0.4)];
  const vx = Math.min(...corners.map((c) => c[0])) - 20;
  const vy = Math.min(...corners.map((c) => c[1])) - 20;
  const vw = Math.max(...corners.map((c) => c[0])) - vx + 20;
  const vh = Math.max(...corners.map((c) => c[1])) - vy + 20;

  return (
    <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} className="w-full h-auto drop-shadow-[0_40px_60px_rgba(0,0,0,0.55)]">
      {/* losa */}
      <BoxShape b={{ x0: minx - 0.15, y0: miny - 0.15, z0: -0.4, x1: maxx + 0.15, y1: maxy + 0.15, z1: 0, top: "#efe9df", fx: "#7d7468", fy: "#a29888" }} />
      {rooms.map((r) => (
        <polygon
          key={r.name}
          points={pts([[r.x, r.y, 0], [r.x + r.w, r.y, 0], [r.x + r.w, r.y + r.d, 0], [r.x, r.y + r.d, 0]])}
          fill={hover === r.name ? "#e8c88f" : floorColor(r)}
          stroke="rgba(0,0,0,0.08)"
          strokeWidth={1}
          className={`transition-colors duration-300 ${onSelect && escenaDe(r.name) ? "cursor-zoom-in" : "cursor-default"}`}
          onMouseEnter={() => setHover(r.name)}
          onMouseLeave={() => setHover(null)}
          onClick={() => {
            if (!onSelect || !escenaDe(r.name)) return;
            const [cx, cy] = iso(r.x + r.w / 2, r.y + r.d / 2, 0);
            onSelect(r, (cx - vx) / vw, (cy - vy) / vh);
          }}
        />
      ))}
      {boxes.map((b, i) => (
        <g key={i} pointerEvents="none">
          <BoxShape b={b} />
        </g>
      ))}
      {rooms.map((r) => {
        const [lx, ly] = iso(r.x + r.w / 2, r.y + r.d / 2, 0);
        const on = hover === r.name;
        return (
          <text
            key={r.name + "-t"}
            x={lx}
            y={ly}
            textAnchor="middle"
            pointerEvents="none"
            className="font-sans"
            fontSize={on ? 13 : 10.5}
            fontWeight={on ? 600 : 500}
            fill={on ? "#1a140d" : "rgba(40,32,24,0.7)"}
            style={{ letterSpacing: "0.04em", transition: "all .2s" }}
          >
            {r.name.toUpperCase()}
          </text>
        );
      })}
    </svg>
  );
}
