"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { observeVisibility } from "@/lib/observe-visibility";
import { cn } from "@/lib/utils";

const FONT_5X7: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11100", "10010", "10001", "10001", "10001", "10010", "11100"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01110"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10011", "10101", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["01110", "10000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00010", "00100", "00100", "00000", "00100"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ":": ["00000", "00100", "00100", "00000", "00100", "00100", "00000"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "*": ["00000", "10101", "01110", "11111", "01110", "10101", "00000"],
  " ": ["000", "000", "000", "000", "000", "000", "000"],
};

function buildTextMatrix(text: string): boolean[][] {
  const chars = text.toUpperCase().split("");
  const rows: boolean[][] = Array.from({ length: 7 }, () => []);

  for (let i = 0; i < chars.length; i++) {
    const glyph = FONT_5X7[chars[i]] ?? FONT_5X7[" "];
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < glyph[r].length; c++) {
        rows[r].push(glyph[r][c] === "1");
      }
      if (i < chars.length - 1) rows[r].push(false);
    }
  }

  return rows;
}

export type LightboardProps = Omit<React.ComponentProps<"div">, "children"> & {
  text?: string;
  rows?: number;
  cols?: number;
  speed?: number;
  color?: string;
  gap?: number;
  interactive?: boolean;
};

export function Lightboard({
  text = "ONE UI",
  rows = 9,
  cols = 36,
  speed = 90,
  color = "#38bdf8",
  gap = 3,
  interactive = false,
  className,
  style,
  ...props
}: LightboardProps) {
  const reducedMotion = useReducedMotion();
  const safeRows = Math.min(24, Math.max(7, Math.round(rows)));
  const safeCols = Math.min(80, Math.max(12, Math.round(cols)));
  const safeGap = Math.max(1, gap);
  const shouldScroll = speed > 0 && !reducedMotion;

  const textMatrix = React.useMemo(() => buildTextMatrix(text), [text]);
  const textWidth = textMatrix[0]?.length ?? 0;
  const scrollLength = textWidth + safeCols;
  const rowOffset = Math.floor((safeRows - 7) / 2);

  const scrollKey = `${text}:${safeCols}`;
  const [offsetState, setOffsetState] = React.useState({
    key: scrollKey,
    value: 0,
  });
  const offset = offsetState.key === scrollKey ? offsetState.value : 0;
  const [painted, setPainted] = React.useState<Record<string, boolean>>({});
  const gridRef = React.useRef<HTMLDivElement>(null);
  const paintModeRef = React.useRef<boolean | null>(null);

  React.useEffect(() => {
    const grid = gridRef.current;
    if (!grid || !shouldScroll || scrollLength <= 0) return;
    let timer = 0;
    return observeVisibility(grid, (visible) => {
      if (!visible) {
        window.clearInterval(timer);
        return;
      }
      timer = window.setInterval(() => {
        setOffsetState((prev) => {
          const current = prev.key === scrollKey ? prev.value : 0;
          return { key: scrollKey, value: (current + 1) % scrollLength };
        });
      }, Math.max(24, speed));
    });
  }, [shouldScroll, speed, scrollLength, scrollKey]);

  React.useEffect(() => {
    const clearPaint = () => {
      paintModeRef.current = null;
    };
    window.addEventListener("pointerup", clearPaint);
    return () => window.removeEventListener("pointerup", clearPaint);
  }, []);

  const isCellLitByText = (r: number, c: number) => {
    const glyphRow = r - rowOffset;
    if (glyphRow < 0 || glyphRow >= 7 || textWidth === 0) return false;

    if (shouldScroll) {
      const sourceCol = c + offset - safeCols;
      if (sourceCol < 0 || sourceCol >= textWidth) return false;
      return textMatrix[glyphRow][sourceCol];
    }

    const centeredStart = Math.max(0, Math.floor((safeCols - textWidth) / 2));
    const sourceCol = c - centeredStart;
    if (sourceCol < 0 || sourceCol >= textWidth) return false;
    return textMatrix[glyphRow][sourceCol];
  };

  const applyPaint = (key: string, nextValue: boolean) => {
    setPainted((prev) => {
      if (prev[key] === nextValue) return prev;
      return { ...prev, [key]: nextValue };
    });
  };

  return (
    <div
      data-slot="lightboard"
      role="img"
      aria-label={text}
      className={cn(
        "w-full select-none rounded-2xl border border-black/15 bg-[#0a0b0f] p-3.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08),0_14px_32px_-12px_rgba(0,0,0,0.55)] dark:border-white/10",
        interactive && "cursor-crosshair touch-none",
        className,
      )}
      style={style}
      {...props}
    >
      <div
        ref={gridRef}
        className="grid w-full"
        style={{
          gridTemplateColumns: `repeat(${safeCols}, minmax(0, 1fr))`,
          gap: `${safeGap}px`,
        }}
      >
        {Array.from({ length: safeRows * safeCols }, (_, index) => {
          const r = Math.floor(index / safeCols);
          const c = index % safeCols;
          const key = `${r}-${c}`;
          const baseLit = isCellLitByText(r, c);
          const lit = key in painted ? painted[key] : baseLit;

          return (
            <span
              key={key}
              data-lit={lit ? "true" : "false"}
              onPointerDown={
                interactive
                  ? () => {
                      const next = !lit;
                      paintModeRef.current = next;
                      applyPaint(key, next);
                    }
                  : undefined
              }
              onPointerEnter={
                interactive
                  ? () => {
                      if (paintModeRef.current === null) return;
                      applyPaint(key, paintModeRef.current);
                    }
                  : undefined
              }
              className="aspect-square w-full rounded-full motion-safe:transition-[background-color,box-shadow,transform] motion-safe:duration-150"
              style={
                lit
                  ? {
                      backgroundColor: color,
                      boxShadow: `0 0 8px ${color}99, inset 0 0 2px rgba(255,255,255,0.7)`,
                    }
                  : {
                      backgroundColor: "rgba(255, 255, 255, 0.08)",
                    }
              }
            />
          );
        })}
      </div>
    </div>
  );
}
