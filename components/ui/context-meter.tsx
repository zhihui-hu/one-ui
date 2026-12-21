"use client";

import { useMemo, useState, type ComponentProps } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { playSound } from "@/lib/sounds";

export type ContextMeterSegment = {
  id: string;
  label: string;
  tokens: number;
  color?: string;
};

export type ContextMeterVariant = "bar" | "field";
export type ContextMeterTone = "color" | "mono";

export type ContextMeterLabels = {
  title: string;
  of: string;
  compact: string;
  bar: string;
  field: string;
};

const DEFAULT_LABELS: ContextMeterLabels = {
  title: "Context window",
  of: "of",
  compact: "Compact",
  bar: "Bar",
  field: "Field",
};

const DEFAULT_SEGMENTS: ContextMeterSegment[] = [
  { id: "chat", label: "Chat", tokens: 108.6 },
  { id: "files", label: "Files", tokens: 46.1 },
  { id: "tools", label: "Tools", tokens: 12.8 },
  { id: "system", label: "System", tokens: 4.2 },
  { id: "memory", label: "Memory", tokens: 3.9 },
];

const COLOR_PALETTE = [
  "#0A84FF",
  "#34C759",
  "#FF9F0A",
  "#AF52DE",
  "#FF375F",
  "#5AC8FA",
];

const MONO_OPACITIES = [0.92, 0.66, 0.44, 0.28, 0.18, 0.12];

const DOT_COUNT = 200;
const RIPPLE_MS = 220;
const ROLL_EASE = [0.34, 1.45, 0.64, 1] as const;

function RollingValue({
  text,
  up,
  reduced,
}: {
  text: string;
  up: boolean;
  reduced: boolean;
}) {
  const chars = text.split("");

  return (
    <span className="inline-flex items-baseline tabular-nums" aria-hidden="true">
      {chars.map((char, index) => {
        const place = chars.length - 1 - index;
        if (!/[0-9]/.test(char)) {
          return (
            <span key={`s-${place}`} className="inline-block">
              {char}
            </span>
          );
        }
        return (
          <span
            key={`p-${place}`}
            className="relative inline-flex h-[1.15em] w-[0.62em] items-center justify-center overflow-hidden"
          >
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={char}
                className="inline-block"
                initial={
                  reduced
                    ? false
                    : {
                        y: up ? "0.22em" : "-0.22em",
                        opacity: 0,
                        filter: "blur(2px)",
                      }
                }
                animate={{ y: "0em", opacity: 1, filter: "blur(0px)" }}
                exit={
                  reduced
                    ? { opacity: 0, transition: { duration: 0 } }
                    : {
                        opacity: 0,
                        filter: "blur(2px)",
                        transition: { duration: 0.15 },
                      }
                }
                transition={
                  reduced
                    ? { duration: 0 }
                    : { duration: 0.42, ease: ROLL_EASE, delay: index * 0.045 }
                }
              >
                {char}
              </motion.span>
            </AnimatePresence>
          </span>
        );
      })}
    </span>
  );
}

export type ContextMeterProps = Omit<ComponentProps<"div">, "children"> & {
  segments?: ContextMeterSegment[];
  total?: number;
  unit?: string;
  variant?: ContextMeterVariant;
  defaultVariant?: ContextMeterVariant;
  onVariantChange?: (variant: ContextMeterVariant) => void;
  tone?: ContextMeterTone;
  showViewToggle?: boolean;
  onCompact?: () => void;
  canCompact?: boolean;
  sound?: boolean;
  labels?: Partial<ContextMeterLabels>;
};

export function ContextMeter({
  segments = DEFAULT_SEGMENTS,
  total = 200,
  unit = "K",
  variant: controlledVariant,
  defaultVariant = "field",
  onVariantChange,
  tone = "color",
  showViewToggle = true,
  onCompact,
  canCompact = true,
  sound = false,
  labels,
  className,
  ...props
}: ContextMeterProps) {
  const reduced = useReducedMotion() ?? false;
  const copy = { ...DEFAULT_LABELS, ...labels };

  const [internalVariant, setInternalVariant] =
    useState<ContextMeterVariant>(defaultVariant);
  const view = controlledVariant ?? internalVariant;

  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const safeTotal = Math.max(1, total);

  const used = useMemo(
    () => segments.reduce((sum, seg) => sum + Math.max(0, seg.tokens), 0),
    [segments],
  );

  const activeSegment = useMemo(
    () => segments.find((seg) => seg.id === hoveredId) ?? null,
    [segments, hoveredId],
  );

  const displayedTokens = activeSegment ? activeSegment.tokens : used;
  const displayedPercent = Math.min(
    100,
    Math.round((displayedTokens / safeTotal) * 100),
  );

  const [prevTokens, setPrevTokens] = useState(displayedTokens);
  const [goingUp, setGoingUp] = useState(true);
  if (prevTokens !== displayedTokens) {
    setGoingUp(displayedTokens >= prevTokens);
    setPrevTokens(displayedTokens);
  }

  const dotOwners = useMemo(() => {
    const owners: (string | null)[] = [];
    for (const seg of segments) {
      const count = Math.round((Math.max(0, seg.tokens) / safeTotal) * DOT_COUNT);
      for (let i = 0; i < count && owners.length < DOT_COUNT; i++) {
        owners.push(seg.id);
      }
    }
    while (owners.length < DOT_COUNT) owners.push(null);
    return owners;
  }, [segments, safeTotal]);

  const dotSignature = dotOwners.map((id) => id ?? "").join("|");
  const [prevDotState, setPrevDotState] = useState<{
    signature: string;
    owners: (string | null)[];
    delays: number[];
  }>(() => ({
    signature: dotSignature,
    owners: dotOwners,
    delays: dotOwners.map(() => 0),
  }));

  if (prevDotState.signature !== dotSignature) {
    let delays: number[];
    if (reduced || prevDotState.owners.length !== DOT_COUNT) {
      delays = dotOwners.map(() => 0);
    } else {
      let first = -1;
      let last = -1;
      for (let i = 0; i < DOT_COUNT; i++) {
        if (prevDotState.owners[i] !== dotOwners[i]) {
          if (first === -1) first = i;
          last = i;
        }
      }
      if (first === -1) {
        delays = dotOwners.map(() => 0);
      } else {
        const span = Math.max(1, last - first);
        delays = dotOwners.map((owner, index) =>
          prevDotState.owners[index] !== owner
            ? Math.round(((index - first) / span) * RIPPLE_MS)
            : 0,
        );
      }
    }
    setPrevDotState({ signature: dotSignature, owners: dotOwners, delays });
  }
  const dotDelays = prevDotState.delays;

  const colorFor = (seg: ContextMeterSegment, index: number) => {
    if (tone === "mono") {
      const alpha = MONO_OPACITIES[index % MONO_OPACITIES.length];
      return `color-mix(in srgb, currentColor ${Math.round(alpha * 100)}%, transparent)`;
    }
    return seg.color ?? COLOR_PALETTE[index % COLOR_PALETTE.length];
  };

  const indexById = useMemo(() => {
    const map = new Map<string, number>();
    segments.forEach((seg, index) => map.set(seg.id, index));
    return map;
  }, [segments]);

  const setView = (next: ContextMeterVariant) => {
    if (next === view) return;
    if (controlledVariant === undefined) setInternalVariant(next);
    onVariantChange?.(next);
    if (sound) playSound("tick", { volume: 0.45 });
  };

  const handleCompact = () => {
    if (!onCompact || !canCompact) return;
    if (sound) playSound("crinkle", { volume: 0.85 });
    onCompact();
  };

  const formattedValue = `${displayedTokens.toFixed(1)}${unit}`;

  return (
    <div
      data-slot="context-meter"
      className={cn(
        "w-full max-w-[360px] rounded-2xl border border-black/[0.06] bg-white p-4 text-neutral-900 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_6px_20px_rgba(0,0,0,0.05)] dark:border-white/[0.08] dark:bg-[#1A1A1A] dark:text-neutral-100",
        className,
      )}
      {...props}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-medium text-neutral-500 dark:text-neutral-400">
            {activeSegment ? activeSegment.label : copy.title}
          </p>
          <div className="mt-0.5 flex items-baseline gap-1.5">
            <span className="sr-only">
              {formattedValue} {copy.of} {safeTotal}
              {unit} ({displayedPercent}%)
            </span>
            <span className="text-[24px] font-semibold tracking-tight leading-none">
              <RollingValue
                text={formattedValue}
                up={goingUp}
                reduced={reduced}
              />
            </span>
            <span className="text-[12px] font-medium text-neutral-400 dark:text-neutral-500">
              {copy.of} {safeTotal}
              {unit} · {displayedPercent}%
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {showViewToggle && (
            <div
              role="group"
              aria-label="View mode"
              className="inline-flex rounded-lg bg-neutral-100 p-0.5 dark:bg-neutral-800/90"
            >
              {(["field", "bar"] as const).map((mode) => {
                const active = view === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setView(mode)}
                    className={cn(
                      "cursor-pointer rounded-md px-2 py-1 text-[11px] font-medium transition-colors",
                      active
                        ? "bg-white text-neutral-900 shadow-xs dark:bg-neutral-700 dark:text-white"
                        : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200",
                    )}
                  >
                    {mode === "field" ? copy.field : copy.bar}
                  </button>
                );
              })}
            </div>
          )}

          {onCompact && (
            <button
              type="button"
              disabled={!canCompact}
              onClick={handleCompact}
              className="cursor-pointer rounded-lg bg-neutral-900 px-2.5 py-1 text-[11px] font-medium text-white transition-[opacity,transform] hover:opacity-90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-neutral-900"
            >
              {copy.compact}
            </button>
          )}
        </div>
      </div>

      <div className="mt-4">
        {view === "field" ? (
          <div
            data-slot="context-meter-field"
            className="grid grid-cols-20 gap-[3px]"
            onMouseLeave={() => setHoveredId(null)}
          >
            {dotOwners.map((ownerId, index) => {
              const segIndex =
                ownerId !== null ? (indexById.get(ownerId) ?? -1) : -1;
              const seg = segIndex >= 0 ? segments[segIndex] : null;
              const dimmed = hoveredId !== null && ownerId !== hoveredId;
              return (
                <span
                  key={index}
                  onMouseEnter={() => {
                    if (ownerId && ownerId !== hoveredId) {
                      setHoveredId(ownerId);
                      if (sound) playSound("wisp", { volume: 0.25 });
                    }
                  }}
                  className={cn(
                    "aspect-square w-full rounded-[3px] transition-[background-color,opacity,transform] duration-200",
                    !seg && "bg-neutral-200/75 dark:bg-neutral-800",
                  )}
                  style={{
                    backgroundColor: seg ? colorFor(seg, segIndex) : undefined,
                    opacity: dimmed ? 0.22 : 1,
                    transform:
                      hoveredId && ownerId === hoveredId
                        ? "scale(1.12)"
                        : "scale(1)",
                    transitionDelay: `${dotDelays[index]}ms`,
                  }}
                />
              );
            })}
          </div>
        ) : (
          <div
            data-slot="context-meter-bar"
            className="flex h-7 w-full items-stretch gap-[2px] rounded-lg bg-neutral-100 p-1 dark:bg-neutral-800/80"
            onMouseLeave={() => setHoveredId(null)}
          >
            {segments.map((seg, index) => {
              const widthPct = Math.max(
                0,
                Math.min(100, (seg.tokens / safeTotal) * 100),
              );
              if (widthPct <= 0) return null;
              const first = index === 0;
              const last = index === segments.length - 1 && used >= safeTotal;
              const dimmed = hoveredId !== null && hoveredId !== seg.id;
              return (
                <motion.button
                  key={seg.id}
                  type="button"
                  aria-label={`${seg.label}: ${seg.tokens.toFixed(1)}${unit}`}
                  onMouseEnter={() => {
                    setHoveredId(seg.id);
                    if (sound) playSound("wisp", { volume: 0.25 });
                  }}
                  onFocus={() => setHoveredId(seg.id)}
                  onBlur={() => setHoveredId(null)}
                  className="h-full cursor-pointer border-0 p-0 outline-none"
                  animate={{
                    width: `${widthPct}%`,
                    opacity: dimmed ? 0.28 : 1,
                  }}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 320, damping: 32 }
                  }
                  style={{
                    backgroundColor: colorFor(seg, index),
                    borderTopLeftRadius: first ? 6 : 2,
                    borderBottomLeftRadius: first ? 6 : 2,
                    borderTopRightRadius: last ? 6 : 2,
                    borderBottomRightRadius: last ? 6 : 2,
                  }}
                />
              );
            })}
          </div>
        )}
      </div>

      <div
        className="mt-3.5 flex flex-wrap gap-1.5"
        onMouseLeave={() => setHoveredId(null)}
      >
        {segments.map((seg, index) => {
          const active = hoveredId === seg.id;
          const dimmed = hoveredId !== null && !active;
          return (
            <button
              key={seg.id}
              type="button"
              onMouseEnter={() => {
                setHoveredId(seg.id);
                if (sound) playSound("wisp", { volume: 0.25 });
              }}
              onFocus={() => setHoveredId(seg.id)}
              onBlur={() => setHoveredId(null)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-[opacity,border-color,background-color]",
                active
                  ? "border-black/15 bg-neutral-100 text-neutral-900 dark:border-white/20 dark:bg-neutral-800 dark:text-white"
                  : "border-black/[0.06] bg-transparent text-neutral-600 hover:bg-neutral-50 dark:border-white/[0.08] dark:text-neutral-300 dark:hover:bg-neutral-800/60",
              )}
              style={{ opacity: dimmed ? 0.45 : 1 }}
            >
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: colorFor(seg, index) }}
              />
              <span>{seg.label}</span>
              <span className="tabular-nums text-neutral-400 dark:text-neutral-500">
                {seg.tokens.toFixed(1)}
                {unit}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default ContextMeter;
