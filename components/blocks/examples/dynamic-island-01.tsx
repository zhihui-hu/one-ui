"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Pause, Play, RotateCcw, Timer } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { playSound } from "@/lib/sounds";

const SPRING = { type: "spring", stiffness: 380, damping: 32, mass: 0.85 } as const;
const INSTANT = { duration: 0 } as const;

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export default function DynamicIsland({ isZh = false }: { isZh?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const [duration, setDuration] = useState(60);
  const [remaining, setRemaining] = useState(duration);
  const [end, setEnd] = useState<number>();
  const reduced = useReducedMotion() ?? false;
  const button = useRef<HTMLButtonElement>(null);
  const region = useId();
  const running = end !== undefined;
  const label =
    remaining === 0
      ? isZh ? "专注完成" : "Session complete"
      : running
        ? isZh ? "专注中" : "Focusing"
        : remaining === duration
          ? isZh ? "专注计时" : "Focus timer"
          : isZh ? "已暂停" : "Paused";

  useEffect(() => {
    if (end === undefined) return;
    const deadline = end;
    let timer = 0;
    let done = false;
    function update() {
      window.clearTimeout(timer);
      if (done) return;
      const ms = deadline - Date.now();
      setRemaining(Math.max(0, Math.ceil(ms / 1000)));
      if (ms <= 0) {
        done = true;
        setEnd(undefined);
        playSound("success", { volume: 0.65 });
      } else {
        timer = window.setTimeout(update, ms % 1000 || 1000);
      }
    }
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [end]);

  function reset(value: number) {
    playSound("softTap", { volume: 0.5 });
    setEnd(undefined);
    setDuration(value);
    setRemaining(value);
  }

  function toggleTimer() {
    playSound("pop", { volume: 0.55 });
    if (end !== undefined) {
      setRemaining(Math.max(0, Math.ceil((end - Date.now()) / 1000)));
      setEnd(undefined);
    } else {
      setEnd(Date.now() + (remaining || duration) * 1000);
    }
  }

  return (
    <div className="mx-auto flex min-h-60 w-full max-w-sm items-start justify-center pt-8">
      <motion.section
        initial={reduced ? false : { opacity: 0, scale: 0.92, y: -8 }}
        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
          width: expanded ? 320 : 196,
          borderRadius: expanded ? 28 : 28,
        }}
        transition={reduced ? INSTANT : SPRING}
        className="max-w-full overflow-hidden bg-foreground p-2 text-sm text-background shadow-lg ring-1 ring-border/20"
        onKeyDown={(event) => {
          if (expanded && event.key === "Escape") {
            setExpanded(false);
            button.current?.focus();
          }
        }}
      >
        <div className="flex items-center gap-1.5">
          <button
            ref={button}
            type="button"
            aria-expanded={expanded}
            aria-controls={region}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-full px-2 py-1.5 text-left hover:bg-background/10 focus-visible:outline-offset-[-2px] motion-safe:transition-colors"
            onClick={() => {
              playSound(expanded ? "close" : "pop", { volume: 0.5 });
              setExpanded((prev) => !prev);
            }}
          >
            <span className="relative grid size-7 shrink-0 place-items-center text-primary">
              <svg viewBox="0 0 32 32" aria-hidden className="absolute inset-0 size-7 -rotate-90 fill-none stroke-current stroke-2">
                <circle cx="16" cy="16" r="14" opacity="0.25" />
                <circle
                  cx="16"
                  cy="16"
                  r="14"
                  pathLength="100"
                  strokeDasharray="100"
                  strokeDashoffset={100 - (remaining / duration) * 100}
                  strokeLinecap="round"
                  className="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-300"
                />
              </svg>
              <Timer className="size-3.5" />
            </span>

            <AnimatePresence initial={false}>
              {expanded && (
                <motion.span
                  key="status-label"
                  role="status"
                  initial={reduced ? false : { opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={reduced ? undefined : { opacity: 0, width: 0 }}
                  transition={reduced ? INSTANT : { duration: 0.2 }}
                  className="min-w-0 flex-1 truncate overflow-hidden font-medium whitespace-nowrap"
                >
                  {label}
                </motion.span>
              )}
            </AnimatePresence>

            <span role="timer" className="ml-auto font-mono text-base font-medium tabular-nums">
              {clock(remaining)}
            </span>
            <ChevronDown
              className={cn(
                "size-3.5 shrink-0 opacity-60 motion-safe:transition-transform motion-safe:duration-200",
                expanded && "rotate-180",
              )}
            />
          </button>

          <button
            type="button"
            aria-label={running ? (isZh ? "暂停" : "Pause") : (isZh ? "开始" : "Start")}
            onClick={toggleTimer}
            className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground hover:opacity-90 motion-safe:transition-transform motion-safe:active:scale-95"
          >
            {running ? <Pause className="size-4" /> : <Play className="size-4 translate-x-px" />}
          </button>
        </div>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              key="controls"
              id={region}
              initial={reduced ? false : { opacity: 0, height: 0, filter: "blur(4px)" }}
              animate={{ opacity: 1, height: "auto", filter: "blur(0px)" }}
              exit={reduced ? undefined : { opacity: 0, height: 0, filter: "blur(4px)" }}
              transition={reduced ? INSTANT : { ...SPRING, opacity: { duration: 0.18 } }}
              className="overflow-hidden"
            >
              <div className="flex items-center gap-2 px-1 pt-2.5 pb-1">
                {[15, 60, 300].map((value) => (
                  <button
                    type="button"
                    key={value}
                    aria-pressed={value === duration}
                    disabled={running}
                    onClick={() => reset(value)}
                    className="min-h-9 flex-1 cursor-pointer rounded-full bg-background/12 px-2 font-mono text-xs tabular-nums hover:bg-background/20 aria-pressed:bg-background aria-pressed:text-foreground disabled:cursor-default disabled:opacity-45 motion-safe:transition-colors"
                  >
                    {clock(value)}
                  </button>
                ))}
                <button
                  type="button"
                  aria-label={isZh ? "重置" : "Reset"}
                  onClick={() => reset(duration)}
                  className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-background/12 hover:bg-background/20 motion-safe:transition-colors"
                >
                  <RotateCcw className="size-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>
    </div>
  );
}
