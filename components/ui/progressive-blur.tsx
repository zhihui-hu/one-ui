"use client";

import type { CSSProperties, HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export type ProgressiveBlurPosition = "top" | "bottom" | "left" | "right" | "both";

export type ProgressiveBlurProps = {
  position?: ProgressiveBlurPosition;
  height?: number | string;
  blur?: number;
  layers?: number;
} & HTMLAttributes<HTMLDivElement>;

type Edge = "top" | "bottom" | "left" | "right";

const GRADIENT_DIR: Record<Edge, string> = {
  top: "to top",
  bottom: "to bottom",
  left: "to left",
  right: "to right",
};

const EDGE_CLASS: Record<Edge, string> = {
  top: "inset-x-0 top-0",
  bottom: "inset-x-0 bottom-0",
  left: "inset-y-0 left-0",
  right: "inset-y-0 right-0",
};

function BlurStack({
  edge,
  size,
  blur,
  count,
}: {
  edge: Edge;
  size: string;
  blur: number;
  count: number;
}) {
  const isHorizontal = edge === "left" || edge === "right";
  const direction = GRADIENT_DIR[edge];

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute", EDGE_CLASS[edge])}
      style={isHorizontal ? { width: size } : { height: size }}
    >
      {Array.from({ length: count }, (_, index) => {
        const step = index + 1;
        const t0 = (index / count) * 100;
        const t1 = (step / count) * 100;
        const t2 = Math.min(100, ((step + 1) / count) * 100);
        // exponential progression avoids harsh banding near the clear edge
        const layerBlur = blur * Math.pow(step / count, 1.65);
        const mask =
          step === count
            ? `linear-gradient(${direction}, transparent ${t0.toFixed(1)}%, #000 ${t1.toFixed(1)}%, #000 100%)`
            : `linear-gradient(${direction}, transparent ${t0.toFixed(1)}%, #000 ${t1.toFixed(1)}%, #000 ${t2.toFixed(1)}%, transparent 100%)`;

        const layerStyle: CSSProperties = {
          backdropFilter: `blur(${layerBlur.toFixed(2)}px)`,
          WebkitBackdropFilter: `blur(${layerBlur.toFixed(2)}px)`,
          maskImage: mask,
          WebkitMaskImage: mask,
        };

        return <div key={index} className="absolute inset-0" style={layerStyle} />;
      })}
    </div>
  );
}

export function ProgressiveBlur({
  position = "bottom",
  height = 80,
  blur = 12,
  layers = 6,
  className,
  style,
  ...rest
}: ProgressiveBlurProps) {
  const count = Math.min(12, Math.max(2, Math.round(layers)));
  const maxBlur = Math.max(0, blur);
  const size = typeof height === "number" ? `${height}px` : height;
  const edges: Edge[] = position === "both" ? ["top", "bottom"] : [position];

  return (
    <div
      aria-hidden="true"
      data-slot="progressive-blur"
      data-position={position}
      style={style}
      className={cn("pointer-events-none absolute inset-0 z-10 overflow-hidden", className)}
      {...rest}
    >
      {edges.map((edge) => (
        <BlurStack key={edge} edge={edge} size={size} blur={maxBlur} count={count} />
      ))}
    </div>
  );
}
