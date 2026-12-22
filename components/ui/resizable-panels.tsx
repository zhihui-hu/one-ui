"use client";

import { useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ResizablePanelsProps = Omit<ComponentProps<"div">, "children" | "lang"> & {
  children: [ReactNode, ReactNode];
  size?: number;
  defaultSize?: number;
  minSize?: number;
  maxSize?: number;
  onSizeChange?: (size: number) => void;
  stacked?: boolean;
  collapsible?: boolean;
  lang?: "en" | "zh";
};

export function ResizablePanels({
  children, size, defaultSize = 35, minSize = 18, maxSize = 75, onSizeChange,
  collapsible = true, stacked = true, lang = "en", className, ...props
}: ResizablePanelsProps) {
  const [local, setLocal] = useState(defaultSize);
  const [dragging, setDragging] = useState(false);
  const start = useRef({ width: 0, origin: 0, size: 0 });
  const min = Math.max(1, Math.min(minSize, 98));
  const max = Math.max(min, Math.min(maxSize, 99));
  const clamp = (v: number) => collapsible && v < min / 2 ? 0 : Math.max(min, Math.min(v, max));
  const width = clamp(size ?? local);
  const change = (v: number) => {
    const next = clamp(Math.round(v * 10) / 10);
    if (next === width) return;
    if (size === undefined) setLocal(next);
    onSizeChange?.(next);
  };
  const restore = () => change(defaultSize || min);
  const label = lang === "zh" ? "调整左侧宽度" : "Resize left panel";

  return (
    <div {...props} data-slot="resizable-panels" lang={lang}
      className={cn("@container/panes flex min-w-0 flex-col", dragging && "select-none", className)}>
      <div className={cn("min-w-0 flex-1", stacked ? "block @[38rem]/panes:grid" : "grid")}
        style={{ gridTemplateColumns: width + "% 0 minmax(0, 1fr)" }}>
        <div data-slot="panel-start" className={cn("min-w-0 overflow-hidden", !width && "hidden", "[&>*]:h-full")} style={{ gridColumn: 1 }}>
          {children[0]}
        </div>
        <div role="separator" tabIndex={0} aria-orientation="vertical" aria-label={label}
          aria-valuemin={collapsible ? 0 : min} aria-valuemax={max} aria-valuenow={width}
          aria-valuetext={width + "%"} title={label}
          className={cn(
            "group relative z-10 col-start-2 w-4 touch-none cursor-col-resize items-center justify-center outline-none before:absolute before:inset-y-0 before:w-px before:bg-border hover:before:bg-primary focus-visible:before:w-0.5 focus-visible:before:bg-primary",
            width ? "-ml-2" : "justify-start",
            stacked ? "hidden @[38rem]/panes:flex" : "flex",
          )}
          onDoubleClick={restore}
          onKeyDown={(event) => {
            const step = event.shiftKey ? 10 : 2;
            switch (event.key) {
              case "ArrowLeft": change(width <= min ? 0 : Math.max(min, width - step)); break;
              case "ArrowRight": change(width ? width + step : min); break;
              case "Enter": if (width && collapsible) change(0); else restore(); break;
              case "Home": change(0); break;
              case "End": change(max); break;
              default: return;
            }
            event.preventDefault();
          }}
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            const rect = event.currentTarget.parentElement!.getBoundingClientRect();
            start.current = { width: rect.width, origin: event.clientX, size: width };
            event.currentTarget.setPointerCapture(event.pointerId);
            setDragging(true);
          }}
          onPointerMove={(event) => {
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
            const { size, origin, width } = start.current;
            if (width) change(size + ((event.clientX - origin) / width) * 100);
          }}
          onPointerCancel={() => change(start.current.size)}
          onLostPointerCapture={() => setDragging(false)}
        >
          <span aria-hidden className={cn("z-10 h-8 w-1 rounded-full bg-muted-foreground/40 group-hover:bg-primary group-focus-visible:bg-primary motion-safe:transition-colors", dragging && "bg-primary")} />
        </div>
        <div data-slot="panel-end" className="col-start-3 min-w-0 [&>*]:h-full">{children[1]}</div>
      </div>
    </div>
  );
}
