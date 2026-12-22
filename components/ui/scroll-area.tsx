"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type ScrollEdgeEffect = "none" | "soft" | "hard";

type ScrollAreaProps = React.ComponentProps<"div"> & {
  edgeEffect?: ScrollEdgeEffect;
};

const SOFT_TOP_MASK = {
  maskImage: "linear-gradient(to bottom, black 0%, rgba(0,0,0,0.65) 45%, transparent 100%)",
  WebkitMaskImage: "linear-gradient(to bottom, black 0%, rgba(0,0,0,0.65) 45%, transparent 100%)",
} as const;

const SOFT_BOTTOM_MASK = {
  maskImage: "linear-gradient(to top, black 0%, rgba(0,0,0,0.65) 45%, transparent 100%)",
  WebkitMaskImage: "linear-gradient(to top, black 0%, rgba(0,0,0,0.65) 45%, transparent 100%)",
} as const;

function ScrollArea({
  className,
  children,
  edgeEffect = "none",
  ...props
}: ScrollAreaProps) {
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const [edges, setEdges] = React.useState({ top: false, bottom: false });

  const updateEdges = React.useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const top = el.scrollTop > 1;
    const bottom = el.scrollHeight - el.scrollTop - el.clientHeight > 1;
    setEdges((prev) => (prev.top === top && prev.bottom === bottom ? prev : { top, bottom }));
  }, []);

  React.useEffect(() => {
    if (edgeEffect === "none") return;
    const el = viewportRef.current;
    if (!el) return;

    updateEdges();
    const observer = new ResizeObserver(updateEdges);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);

    return () => observer.disconnect();
  }, [edgeEffect, updateEdges]);

  return (
    <div
      data-slot="scroll-area"
      data-edge-effect={edgeEffect !== "none" ? edgeEffect : undefined}
      className={cn("relative overflow-hidden", className)}
      {...props}
    >
      <div
        ref={viewportRef}
        data-slot="scroll-area-viewport"
        onScroll={edgeEffect !== "none" ? updateEdges : undefined}
        className="size-full overflow-auto rounded-[inherit] outline-none [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin] focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        {children}
      </div>

      {edgeEffect === "soft" && (
        <>
          <div
            aria-hidden="true"
            data-slot="scroll-area-edge-top"
            style={SOFT_TOP_MASK}
            className={cn(
              "pointer-events-none absolute inset-x-0 top-0 z-10 h-10 bg-gradient-to-b from-background/85 via-background/35 to-transparent backdrop-blur-[6px] motion-safe:transition-opacity motion-safe:duration-200",
              edges.top ? "opacity-100" : "opacity-0",
            )}
          />
          <div
            aria-hidden="true"
            data-slot="scroll-area-edge-bottom"
            style={SOFT_BOTTOM_MASK}
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-0 z-10 h-10 bg-gradient-to-t from-background/85 via-background/35 to-transparent backdrop-blur-[6px] motion-safe:transition-opacity motion-safe:duration-200",
              edges.bottom ? "opacity-100" : "opacity-0",
            )}
          />
        </>
      )}

      {edgeEffect === "hard" && (
        <>
          <div
            aria-hidden="true"
            data-slot="scroll-area-edge-top"
            className={cn(
              "pointer-events-none absolute inset-x-0 top-0 z-10 h-7 border-b border-border/60 bg-background/70 backdrop-blur-md motion-safe:transition-opacity motion-safe:duration-150",
              edges.top ? "opacity-100" : "opacity-0",
            )}
          />
          <div
            aria-hidden="true"
            data-slot="scroll-area-edge-bottom"
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-0 z-10 h-7 border-t border-border/60 bg-background/70 backdrop-blur-md motion-safe:transition-opacity motion-safe:duration-150",
              edges.bottom ? "opacity-100" : "opacity-0",
            )}
          />
        </>
      )}
    </div>
  );
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<"div"> & {
  orientation?: "vertical" | "horizontal";
}) {
  return (
    <div
      aria-hidden="true"
      data-slot="scroll-area-scrollbar"
      data-orientation={orientation}
      className={cn("hidden", className)}
      {...props}
    />
  );
}

export { ScrollArea, ScrollBar };
export type { ScrollAreaProps, ScrollEdgeEffect };
