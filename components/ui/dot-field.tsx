"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { observeVisibility } from "@/lib/observe-visibility";
import { cn } from "@/lib/utils";

type DotPoint = {
  cx: number;
  cy: number;
  cz: number;
  sx: number;
  sy: number;
  sz: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
};

function createDots(): DotPoint[] {
  const points: DotPoint[] = [];
  const step = 4;
  for (let ix = -step; ix <= step; ix += 2) {
    for (let iy = -step; iy <= step; iy += 2) {
      for (let iz = -step; iz <= step; iz += 2) {
        const onSurface = Math.abs(ix) === step || Math.abs(iy) === step || Math.abs(iz) === step;
        if (!onSurface) continue;
        const nx = ix / step;
        const ny = iy / step;
        const nz = iz / step;
        const len = Math.hypot(nx, ny, nz) || 1;
        points.push({
          cx: nx * 62,
          cy: ny * 62,
          cz: nz * 62,
          sx: (nx / len) * 74,
          sy: (ny / len) * 74,
          sz: (nz / len) * 74,
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
        });
      }
    }
  }
  return points;
}

export type DotFieldProps = Omit<React.ComponentProps<"div">, "children"> & {
  shape?: "cube" | "sphere";
  paused?: boolean;
};

export function DotField({
  shape = "cube",
  paused = false,
  className,
  onPointerMove,
  onPointerLeave,
  ...props
}: DotFieldProps) {
  const reduced = useReducedMotion() || paused;
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const pointerRef = React.useRef({ x: 0, y: 0, active: false });
  const shapeRef = React.useRef(shape);
  const redraw = React.useRef<() => void>(() => {});

  React.useEffect(() => {
    shapeRef.current = shape;
    redraw.current();
  }, [shape]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dots = createDots();
    const projected = dots.map(() => ({ x: 0, y: 0, z: 0, size: 0, alpha: 0 }));
    const cosX = Math.cos(0.42);
    const sinX = Math.sin(0.42);
    let morph = shapeRef.current === "sphere" ? 1 : 0;
    let bloom = reduced ? 1 : 0.35;
    let angle = 0.55;
    let frame = 0;
    let lastFrame = 0;
    let visible = false;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const render = (time: number) => {
      frame = 0;
      if (!visible || !width || !height) return;
      const dt = lastFrame ? Math.min(40, time - lastFrame) / (1000 / 60) : 1;
      lastFrame = time;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const target = shapeRef.current === "sphere" ? 1 : 0;
      morph += (target - morph) * (reduced ? 1 : 1 - 0.9 ** dt);
      bloom += (1 - bloom) * (reduced ? 1 : 1 - 0.88 ** dt);
      if (!reduced) angle += 0.008 * dt;
      const cosY = Math.cos(angle);
      const sinY = Math.sin(angle);
      const fit = Math.min(width / 210, height / 200, 1);
      ctx.fillStyle = getComputedStyle(canvas).color;

      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];
        const px = (dot.cx + (dot.sx - dot.cx) * morph) * bloom;
        const py = (dot.cy + (dot.sy - dot.cy) * morph) * bloom;
        const pz = (dot.cz + (dot.sz - dot.cz) * morph) * bloom;

        const rx = px * cosY - pz * sinY;
        const rz1 = px * sinY + pz * cosY;
        const ry = py * cosX - rz1 * sinX;
        const rz = py * sinX + rz1 * cosX;

        const perspective = (260 / (260 - rz)) * fit;
        const tx = width / 2 + rx * perspective;
        const ty = height / 2 + ry * perspective;

        if (!reduced && pointerRef.current.active) {
          const dx = tx + dot.x - pointerRef.current.x;
          const dy = ty + dot.y - pointerRef.current.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 56 && dist > 0.1) {
            const force = ((56 - dist) / 56) * 2.4;
            dot.vx += (dx / dist) * force;
            dot.vy += (dy / dist) * force;
          }
        }

        dot.vx = (dot.vx - dot.x * 0.14) * 0.8;
        dot.vy = (dot.vy - dot.y * 0.14) * 0.8;
        dot.x += dot.vx;
        dot.y += dot.vy;

        const point = projected[i];
        point.x = tx + dot.x;
        point.y = ty + dot.y;
        point.z = rz;
        point.size = Math.max(1.6, 2.7 * perspective);
        point.alpha = Math.min(0.95, Math.max(0.18, (rz + 95) / 170));
      }

      projected.sort((a, b) => a.z - b.z);
      for (const p of projected) {
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduced) frame = requestAnimationFrame(render);
    };

    const refresh = () => {
      cancelAnimationFrame(frame);
      lastFrame = 0;
      if (visible) frame = requestAnimationFrame(render);
    };
    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(width * dpr);
      const h = Math.round(height * dpr);
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      refresh();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const disconnect = observeVisibility(canvas, (inView) => {
      visible = inView;
      refresh();
    });
    const theme = new MutationObserver(refresh);
    if (reduced) theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    redraw.current = refresh;
    resize();
    return () => {
      redraw.current = () => {};
      observer.disconnect();
      disconnect();
      theme.disconnect();
    };
  }, [reduced]);

  return (
    <div
      {...props}
      data-slot="dot-field"
      className={cn("h-56 w-full text-foreground", className)}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (reduced || event.defaultPrevented) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        pointerRef.current = { x: event.clientX - bounds.left, y: event.clientY - bounds.top, active: true };
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        pointerRef.current.active = false;
      }}
    >
      <canvas ref={canvasRef} aria-hidden className="size-full" />
    </div>
  );
}
