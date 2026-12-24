"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

type HSVA = { h: number; s: number; v: number; a: number };

const DEFAULT_PRESETS = [
  "#0088ff",
  "#6366f1",
  "#ec4899",
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#14b8a6",
] as const;

const CHECKERBOARD_STYLE: React.CSSProperties = {
  backgroundImage:
    "linear-gradient(45deg, rgba(128,128,128,0.22) 25%, transparent 25%), linear-gradient(-45deg, rgba(128,128,128,0.22) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(128,128,128,0.22) 75%), linear-gradient(-45deg, transparent 75%, rgba(128,128,128,0.22) 75%)",
  backgroundSize: "8px 8px",
  backgroundPosition: "0 0, 0 4px, 4px -4px, -4px 0",
};

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function parseHex(input: string): HSVA | null {
  const raw = input.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]+$/.test(raw)) return null;

  let r = 0;
  let g = 0;
  let b = 0;
  let a = 1;

  if (raw.length === 3 || raw.length === 4) {
    r = parseInt(raw[0] + raw[0], 16);
    g = parseInt(raw[1] + raw[1], 16);
    b = parseInt(raw[2] + raw[2], 16);
    if (raw.length === 4) a = parseInt(raw[3] + raw[3], 16) / 255;
  } else if (raw.length === 6 || raw.length === 8) {
    r = parseInt(raw.slice(0, 2), 16);
    g = parseInt(raw.slice(2, 4), 16);
    b = parseInt(raw.slice(4, 6), 16);
    if (raw.length === 8) a = parseInt(raw.slice(6, 8), 16) / 255;
  } else {
    return null;
  }

  return rgbaToHsva(r, g, b, a);
}

function rgbaToHsva(r: number, g: number, b: number, a: number): HSVA {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
    else if (max === gn) h = ((bn - rn) / d + 2) * 60;
    else h = ((rn - gn) / d + 4) * 60;
  }

  const s = max === 0 ? 0 : (d / max) * 100;
  const v = max * 100;
  return { h, s, v, a: clamp(a, 0, 1) };
}

function hsvaToRgba({ h, s, v, a }: HSVA) {
  const sn = clamp(s, 0, 100) / 100;
  const vn = clamp(v, 0, 100) / 100;
  const c = vn * sn;
  const hh = ((h % 360) + 360) % 360;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = vn - c;

  let r = 0;
  let g = 0;
  let b = 0;
  if (hh < 60) [r, g, b] = [c, x, 0];
  else if (hh < 120) [r, g, b] = [x, c, 0];
  else if (hh < 180) [r, g, b] = [0, c, x];
  else if (hh < 240) [r, g, b] = [0, x, c];
  else if (hh < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
    a: clamp(a, 0, 1),
  };
}

function toHexByte(n: number) {
  return clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
}

function hsvaToHex(hsva: HSVA, includeAlpha: boolean) {
  const { r, g, b, a } = hsvaToRgba(hsva);
  const base = `#${toHexByte(r)}${toHexByte(g)}${toHexByte(b)}`;
  if (includeAlpha && a < 0.996) {
    return `${base}${toHexByte(a * 255)}`;
  }
  return base;
}

export type ColorPickerProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  presets?: readonly string[];
  showAlpha?: boolean;
};

export function ColorPicker({
  value,
  defaultValue = "#0088ff",
  onValueChange,
  presets = DEFAULT_PRESETS,
  showAlpha = false,
  className,
  ...props
}: ColorPickerProps) {
  const [internalHsva, setInternalHsva] = React.useState<HSVA>(
    () => parseHex(value ?? defaultValue) ?? { h: 208, s: 100, v: 100, a: 1 },
  );

  // derive controlled hsva without losing hue when saturation or brightness hits 0
  const hsva = React.useMemo<HSVA>(() => {
    if (value === undefined) return internalHsva;
    const parsed = parseHex(value);
    if (!parsed) return internalHsva;
    const internalHex = hsvaToHex(internalHsva, showAlpha);
    const incomingHex = hsvaToHex(parsed, showAlpha);
    if (incomingHex.toLowerCase() === internalHex.toLowerCase()) {
      return internalHsva;
    }
    return {
      h: parsed.s === 0 || parsed.v === 0 ? internalHsva.h : parsed.h,
      s: parsed.s,
      v: parsed.v,
      a: showAlpha ? parsed.a : 1,
    };
  }, [value, internalHsva, showAlpha]);

  const currentHex = hsvaToHex(hsva, showAlpha);
  const [draft, setDraft] = React.useState(currentHex);
  const [editing, setEditing] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const copyTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const commit = React.useCallback(
    (next: HSVA) => {
      const normalized: HSVA = {
        h: ((next.h % 360) + 360) % 360,
        s: clamp(next.s, 0, 100),
        v: clamp(next.v, 0, 100),
        a: showAlpha ? clamp(next.a, 0, 1) : 1,
      };
      setInternalHsva(normalized);
      onValueChange?.(hsvaToHex(normalized, showAlpha));
    },
    [onValueChange, showAlpha],
  );

  const updateAreaFromPointer = (el: HTMLDivElement, clientX: number, clientY: number) => {
    const rect = el.getBoundingClientRect();
    const s = clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
    const v = clamp((1 - (clientY - rect.top) / rect.height) * 100, 0, 100);
    commit({ ...hsva, s, v });
  };

  const updateHueFromPointer = (el: HTMLDivElement, clientX: number) => {
    const rect = el.getBoundingClientRect();
    const h = clamp(((clientX - rect.left) / rect.width) * 360, 0, 359.99);
    commit({ ...hsva, h });
  };

  const updateAlphaFromPointer = (el: HTMLDivElement, clientX: number) => {
    const rect = el.getBoundingClientRect();
    const a = clamp((clientX - rect.left) / rect.width, 0, 1);
    commit({ ...hsva, a });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentHex);
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const rgba = hsvaToRgba(hsva);
  const opaqueRgb = `rgb(${rgba.r}, ${rgba.g}, ${rgba.b})`;
  const previewColor = `rgba(${rgba.r}, ${rgba.g}, ${rgba.b}, ${showAlpha ? rgba.a : 1})`;

  return (
    <div
      {...props}
      data-slot="color-picker"
      className={cn(
        "flex w-full max-w-[272px] flex-col gap-3 rounded-2xl border border-border bg-background p-3 shadow-sm select-none",
        className,
      )}
    >
      <div
        role="slider"
        tabIndex={0}
        aria-label="Saturation and brightness"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(hsva.s)}
        aria-valuetext={`Saturation ${Math.round(hsva.s)}%, brightness ${Math.round(hsva.v)}%`}
        className="relative h-40 w-full cursor-crosshair touch-none overflow-hidden rounded-xl border border-black/10 outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-white/10"
        style={{ backgroundColor: `hsl(${hsva.h}, 100%, 50%)` }}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          event.currentTarget.focus();
          updateAreaFromPointer(event.currentTarget, event.clientX, event.clientY);
        }}
        onPointerMove={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
          updateAreaFromPointer(event.currentTarget, event.clientX, event.clientY);
        }}
        onKeyDown={(event) => {
          const step = event.shiftKey ? 10 : 1;
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            commit({ ...hsva, s: hsva.s - step });
          } else if (event.key === "ArrowRight") {
            event.preventDefault();
            commit({ ...hsva, s: hsva.s + step });
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            commit({ ...hsva, v: hsva.v + step });
          } else if (event.key === "ArrowDown") {
            event.preventDefault();
            commit({ ...hsva, v: hsva.v - step });
          }
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: "linear-gradient(to right, #fff, transparent)" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: "linear-gradient(to top, #000, transparent)" }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.35),0_2px_6px_rgba(0,0,0,0.35)]"
          style={{
            left: `${hsva.s}%`,
            top: `${100 - hsva.v}%`,
            backgroundColor: opaqueRgb,
          }}
        />
      </div>

      <div className="flex flex-col gap-2.5">
        <div
          role="slider"
          tabIndex={0}
          aria-label="Hue"
          aria-valuemin={0}
          aria-valuemax={360}
          aria-valuenow={Math.round(hsva.h)}
          className="relative h-3.5 w-full cursor-pointer touch-none rounded-full border border-black/10 outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-white/10"
          style={{
            background:
              "linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)",
          }}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            event.currentTarget.focus();
            updateHueFromPointer(event.currentTarget, event.clientX);
          }}
          onPointerMove={(event) => {
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
            updateHueFromPointer(event.currentTarget, event.clientX);
          }}
          onKeyDown={(event) => {
            const step = event.shiftKey ? 15 : 2;
            if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
              event.preventDefault();
              commit({ ...hsva, h: clamp(hsva.h - step, 0, 359.99) });
            } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
              event.preventDefault();
              commit({ ...hsva, h: clamp(hsva.h + step, 0, 359.99) });
            } else if (event.key === "Home") {
              event.preventDefault();
              commit({ ...hsva, h: 0 });
            } else if (event.key === "End") {
              event.preventDefault();
              commit({ ...hsva, h: 359.99 });
            }
          }}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.3),0_2px_4px_rgba(0,0,0,0.25)]"
            style={{
              left: `${(hsva.h / 360) * 100}%`,
              backgroundColor: `hsl(${hsva.h}, 100%, 50%)`,
            }}
          />
        </div>

        {showAlpha && (
          <div
            role="slider"
            tabIndex={0}
            aria-label="Opacity"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(hsva.a * 100)}
            className="relative h-3.5 w-full cursor-pointer touch-none overflow-hidden rounded-full border border-black/10 outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-white/10"
            style={CHECKERBOARD_STYLE}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              event.currentTarget.focus();
              updateAlphaFromPointer(event.currentTarget, event.clientX);
            }}
            onPointerMove={(event) => {
              if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
              updateAlphaFromPointer(event.currentTarget, event.clientX);
            }}
            onKeyDown={(event) => {
              const step = event.shiftKey ? 0.1 : 0.02;
              if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
                event.preventDefault();
                commit({ ...hsva, a: clamp(hsva.a - step, 0, 1) });
              } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
                event.preventDefault();
                commit({ ...hsva, a: clamp(hsva.a + step, 0, 1) });
              } else if (event.key === "Home") {
                event.preventDefault();
                commit({ ...hsva, a: 0 });
              } else if (event.key === "End") {
                event.preventDefault();
                commit({ ...hsva, a: 1 });
              }
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: `linear-gradient(to right, transparent, ${opaqueRgb})`,
              }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.3),0_2px_4px_rgba(0,0,0,0.25)]"
              style={{
                left: `${hsva.a * 100}%`,
                backgroundColor: previewColor,
              }}
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="relative size-8 shrink-0 overflow-hidden rounded-lg border border-black/10 dark:border-white/10"
          style={showAlpha ? CHECKERBOARD_STYLE : undefined}
        >
          <span
            className="absolute inset-0"
            style={{ backgroundColor: previewColor }}
          />
        </span>

        <input
          type="text"
          aria-label="Hex color"
          value={editing ? draft : currentHex}
          spellCheck={false}
          autoComplete="off"
          onFocus={() => {
            setDraft(currentHex);
            setEditing(true);
          }}
          onBlur={() => {
            setEditing(false);
            const parsed = parseHex(draft);
            if (parsed) commit(parsed);
          }}
          onChange={(event) => {
            const next = event.target.value;
            setDraft(next);
            const cleaned = next.trim().replace(/^#/, "");
            if (cleaned.length === 6 || (showAlpha && cleaned.length === 8)) {
              const parsed = parseHex(next);
              if (parsed) commit(parsed);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              const parsed = parseHex(draft);
              if (parsed) commit(parsed);
              else setDraft(currentHex);
              event.currentTarget.blur();
            }
          }}
          className="h-8 min-w-0 flex-1 rounded-lg border border-border bg-muted/50 px-2.5 font-mono text-xs uppercase text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
        />

        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Copied color" : "Copy hex color"}
          title={copied ? "Copied" : "Copy"}
          className={cn(
            "grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg border border-border bg-background text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-colors",
            copied && "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
          )}
        >
          {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
        </button>
      </div>

      {presets.length > 0 && (
        <div className="grid grid-cols-8 gap-1.5 pt-0.5" role="group" aria-label="Preset colors">
          {presets.map((preset) => {
            const active = preset.toLowerCase() === currentHex.toLowerCase();
            return (
              <button
                key={preset}
                type="button"
                aria-label={`Select color ${preset}`}
                aria-pressed={active}
                onClick={() => {
                  const parsed = parseHex(preset);
                  if (parsed) commit(parsed);
                }}
                className={cn(
                  "size-6 cursor-pointer rounded-full border border-black/10 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background motion-safe:transition-transform motion-safe:hover:scale-110 dark:border-white/15",
                  active && "ring-2 ring-foreground ring-offset-2 ring-offset-background",
                )}
                style={{ backgroundColor: preset }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
