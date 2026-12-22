"use client";

import * as React from "react";
import { Check, Eraser, Undo2 } from "lucide-react";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

type Point = { x: number; y: number; width?: number; pressure?: number };
type ActiveStroke = { id: number; stroke: SignatureStroke; time: number };
export type SignatureStroke = { color: string; points: Point[] };

export type SignaturePadProps = Omit<React.ComponentProps<"div">, "children" | "defaultValue"> & {
  value?: SignatureStroke[];
  defaultValue?: SignatureStroke[];
  onValueChange?: (strokes: SignatureStroke[]) => void;
  onSave?: (png: Blob) => void | Promise<void>;
  colors?: readonly string[];
  variableWidth?: boolean;
  animateClear?: boolean;
  disabled?: boolean;
  sound?: boolean;
  labels?: Partial<SignaturePadLabels>;
};

const defaults = {
  canvas: "Signature drawing area", placeholder: "Sign here", color: "Ink",
  clear: "Clear", undo: "Undo", save: "Save", saving: "Saving", saved: "Saved", error: "Could not save. Try again.",
};

export type SignaturePadLabels = typeof defaults;

function draw(canvas: HTMLCanvasElement, strokes: SignatureStroke[]) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const scale = Math.min(3, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(width * scale)) canvas.width = Math.round(width * scale);
  if (canvas.height !== Math.round(height * scale)) canvas.height = Math.round(height * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (const { points, color } of strokes) {
    if (!points.length) continue;
    ctx.strokeStyle = color;
    ctx.lineWidth = points[0].width ?? 2.4;
    ctx.beginPath();
    ctx.moveTo(points[0].x * width, points[0].y * height);
    for (let i = 1; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      const mx = (a.x + b.x) * width / 2;
      const my = (a.y + b.y) * height / 2;
      ctx.quadraticCurveTo(a.x * width, a.y * height, mx, my);
      if (a.width !== undefined) {
        ctx.lineWidth = a.width;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(mx, my);
      }
    }
    const last = points[points.length - 1];
    ctx.lineWidth = last.width ?? 2.4;
    ctx.lineTo(last.x * width, last.y * height);
    ctx.stroke();
  }
}

function sample(
  event: PointerEvent,
  rect: DOMRect,
  variableWidth: boolean,
  previous?: Point,
  elapsed = 0,
): Point {
  const x = (event.clientX - rect.left) / Math.max(rect.width, 1);
  const y = (event.clientY - rect.top) / Math.max(rect.height, 1);
  if (!variableWidth) return { x, y };
  const pressure = event.pointerType === "pen" && event.pressure > 0
    ? event.pressure
    : previous?.pressure ?? 0.5;
  const distance = previous ? Math.hypot((x - previous.x) * rect.width, (y - previous.y) * rect.height) : 0;
  const speed = distance / Math.max(elapsed, 1);
  const target = (1.1 + pressure * 2.8) * (0.55 + 0.45 / (1 + speed));
  const width = previous?.width === undefined
    ? target
    : previous.width + (target - previous.width) * (1 - Math.exp(-Math.max(elapsed, 1) / 20));
  return { x, y, width, pressure };
}

function appendPoints(current: ActiveStroke, event: React.PointerEvent<HTMLCanvasElement>, variableWidth: boolean) {
  const rect = event.currentTarget.getBoundingClientRect();
  const samples = event.nativeEvent.getCoalescedEvents?.();
  const points = current.stroke.points;
  for (const input of samples?.length ? samples : [event.nativeEvent]) {
    const last = points[points.length - 1];
    const next = sample(input, rect, variableWidth, last, input.timeStamp - current.time);
    if (next.x === last.x && next.y === last.y) continue;
    points.push(next);
    current.time = input.timeStamp;
  }
}

const action = "grid size-8 cursor-pointer place-items-center rounded-full border border-border text-muted-foreground hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35";

export function SignaturePad({
  value,
  defaultValue = [],
  onValueChange,
  onSave,
  colors = ["#18181B", "#2563EB", "#E11D48"],
  variableWidth = true,
  animateClear = true,
  disabled,
  sound = true,
  labels,
  className,
  ...props
}: SignaturePadProps) {
  const text = { ...defaults, ...labels };
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const overlay = React.useRef<HTMLCanvasElement>(null);
  const active = React.useRef<ActiveStroke | null>(null);
  const frame = React.useRef(0);
  const [local, setLocal] = React.useState(defaultValue);
  const [rewind, setRewind] = React.useState<SignatureStroke[] | null>(null);
  const [ink, setInk] = React.useState(0);
  const [drawing, setDrawing] = React.useState(false);
  const [status, setStatus] = React.useState<"save" | "saving" | "saved" | "error">("save");
  const strokes = value ?? local;
  const clearing = rewind !== null && !strokes.length;
  const locked = disabled || status === "saving" || clearing;

  React.useLayoutEffect(() => {
    const base = canvas.current;
    const layer = overlay.current;
    if (!base || !layer) return;
    let baseStrokes = strokes;
    let remaining: SignatureStroke[] = [];
    let raf = 0;
    const paint = () => {
      draw(base, baseStrokes);
      draw(layer, active.current ? [active.current.stroke] : remaining);
    };
    const observer = new ResizeObserver(paint);
    observer.observe(base);
    if (rewind && !strokes.length) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
      const start = performance.now();
      const duration = Math.min(660, 150 + 80 * rewind.length);
      let index = -1;
      const step = (time: number) => {
        const left = rewind.length * Math.min(1, 1 - (time - start) / duration);
        if (!animateClear || reduced.matches || left <= 0) {
          setRewind(null);
          return;
        }
        const next = Math.ceil(left) - 1;
        if (index !== next) {
          index = next;
          baseStrokes = rewind.slice(0, index);
          draw(base, baseStrokes);
        }
        const stroke = rewind[index];
        remaining = [{ ...stroke, points: stroke.points.slice(0, Math.ceil(stroke.points.length * (left - index))) }];
        draw(layer, remaining);
        raf = requestAnimationFrame(step);
      };
      step(start);
    } else {
      paint();
    }
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [strokes, rewind, animateClear]);

  React.useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function update(next: SignatureStroke[]) {
    setStatus("save");
    if (value === undefined) setLocal(next);
    onValueChange?.(next);
  }

  function finish(event: React.PointerEvent<HTMLCanvasElement>, cancel = false) {
    const current = active.current;
    if (current?.id !== event.pointerId) return;
    active.current = null;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    setDrawing(false);
    draw(event.currentTarget, []);
    if (!cancel && !locked) {
      appendPoints(current, event, variableWidth);
      update([...strokes, current.stroke]);
    }
  }

  function clear() {
    if (animateClear && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRewind(strokes);
    }
    update([]);
    if (sound) playSound("reset", { volume: 0.5 });
  }

  async function save() {
    const base = canvas.current;
    if (!base || !onSave || locked || drawing || !strokes.length) return;
    setStatus("saving");
    try {
      const png = await new Promise<Blob | null>((resolve) => base.toBlob(resolve, "image/png"));
      if (!png) throw new Error("PNG export failed");
      await onSave(png);
      setStatus("saved");
      if (sound) playSound("success", { volume: 0.6 });
    } catch {
      setStatus("error");
      if (sound) playSound("error", { volume: 0.5 });
    }
  }

  return (
    <div {...props} data-slot="signature-pad" className={cn("w-full", className)}>
      <div className="relative h-44 overflow-hidden rounded-[14px] bg-foreground/[0.025]">
        <canvas ref={canvas} className="absolute inset-0 size-full dark:hue-rotate-180 dark:invert" aria-hidden />
        <canvas
          ref={overlay}
          aria-label={text.canvas}
          className={cn("absolute inset-0 size-full touch-none dark:hue-rotate-180 dark:invert", locked ? "cursor-not-allowed" : "cursor-crosshair")}
          onPointerDown={(event) => {
            if (locked || active.current || !event.isPrimary || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            const p = sample(event.nativeEvent, event.currentTarget.getBoundingClientRect(), variableWidth);
            const stroke = { color: colors[ink] ?? colors[0] ?? "#18181B", points: [p, p] };
            active.current = { id: event.pointerId, stroke, time: event.timeStamp };
            setStatus("save");
            setDrawing(true);
            draw(event.currentTarget, [stroke]);
          }}
          onPointerMove={(event) => {
            const current = active.current;
            if (current?.id !== event.pointerId) return;
            appendPoints(current, event, variableWidth);
            if (!frame.current) frame.current = requestAnimationFrame(() => {
              frame.current = 0;
              if (overlay.current) draw(overlay.current, [current.stroke]);
            });
          }}
          onPointerUp={(event) => finish(event)}
          onPointerCancel={(event) => finish(event, true)}
          onLostPointerCapture={(event) => finish(event, true)}
        />
        <div aria-hidden className="pointer-events-none absolute inset-x-6 bottom-8 border-b border-dashed border-foreground/15" />
        {!strokes.length && !drawing && !clearing && <span className="pointer-events-none absolute inset-x-0 bottom-2 text-center text-xs text-muted-foreground">{text.placeholder}</span>}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="mr-auto flex flex-wrap gap-1.5">
          {colors.map((color, index) => (
            <button
              key={index}
              type="button"
              disabled={locked || drawing}
              aria-label={text.color + " " + color}
              aria-pressed={index === ink}
              className="size-5 cursor-pointer rounded-full border-2 border-transparent opacity-70 hover:opacity-100 aria-pressed:border-foreground aria-pressed:opacity-100 disabled:cursor-not-allowed"
              style={{ backgroundColor: color }}
              onClick={() => {
                if (index !== ink && sound) playSound("softTap", { volume: 0.4 });
                setInk(index);
              }}
            />
          ))}
        </div>
        <button type="button" disabled={!strokes.length || locked || drawing} className={action} aria-label={text.undo}
          onClick={() => { update(strokes.slice(0, -1)); if (sound) playSound("undo", { volume: 0.5 }); }}>
          <Undo2 className="size-3.5" />
        </button>
        <button type="button" disabled={!strokes.length || locked || drawing} className={action} aria-label={text.clear}
          onClick={clear}>
          <Eraser className="size-3.5" />
        </button>
        {onSave && (
          <button
            type="button"
            disabled={!strokes.length || locked || drawing}
            onClick={save}
            aria-live="polite"
            className={cn("inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-foreground px-3.5 text-xs font-semibold text-background disabled:cursor-not-allowed disabled:opacity-40", status === "saved" && "bg-emerald-600 text-white")}
          >
            {status === "saved" && <Check className="size-3.5" />}
            {text[status === "error" ? "save" : status]}
          </button>
        )}
      </div>
      {status === "error" && <p role="alert" className="mt-2 text-xs text-destructive">{text.error}</p>}
    </div>
  );
}
