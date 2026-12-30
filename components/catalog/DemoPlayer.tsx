"use client";

import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

const INTERACTIVE_SELECTOR = [
  "button:not(:disabled)",
  "[role='switch']:not([aria-disabled='true'])",
  "[role='tab']:not([aria-disabled='true'])",
  "[role='radio']:not([aria-disabled='true'])",
  "[role='checkbox']:not([aria-disabled='true'])",
  "input[type='checkbox']:not(:disabled)",
  "input[type='range']:not(:disabled)",
].join(", ");

const CURSOR_TINTS = [
  "#2563eb",
  "#7c3aed",
  "#d97706",
  "#059669",
  "#e11d48",
  "#0284c7",
] as const;

export function pickBySeed<T>(seed: string, choices: readonly T[]) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return choices[Math.abs(hash) % choices.length];
}

export function isInteractiveTarget(target: EventTarget | null) {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      "button, a, input, select, textarea, label, [data-interactive], [role='button'], [role='switch'], [role='tab'], [role='radio'], [role='slider'], [role='checkbox'], [contenteditable='true']",
    ),
  );
}

/**
 * Measures intrinsic content size and scales it smoothly to fit its container:
 * small components stay crisp at 1:1 scale, larger ones scale down proportionally.
 */
export function AutoScalePreview({
  children,
  padding = 24,
  maxScale = 1,
  minScale = 0.34,
  className,
}: {
  children: ReactNode;
  padding?: number;
  maxScale?: number;
  minScale?: number;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content) return;

    let raf = 0;
    const measure = () => {
      raf = 0;
      const availW = Math.max(40, container.clientWidth - padding * 2);
      const availH = Math.max(40, container.clientHeight - padding * 2);
      const naturalW = Math.max(1, content.scrollWidth, content.offsetWidth);
      const naturalH = Math.max(1, content.scrollHeight, content.offsetHeight);
      const next = Math.max(
        minScale,
        Math.min(maxScale, availW / naturalW, availH / naturalH),
      );
      const resolved = Number.isFinite(next) ? next : 1;
      setScale((prev) => (Math.abs(prev - resolved) < 0.005 ? prev : resolved));
      setReady(true);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };

    schedule();
    const ro = new ResizeObserver(schedule);
    ro.observe(container);
    ro.observe(content);
    const timer = window.setTimeout(schedule, 120);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      window.clearTimeout(timer);
    };
  }, [padding, maxScale, minScale]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative flex size-full items-center justify-center overflow-hidden",
        className,
      )}
    >
      <div
        ref={contentRef}
        data-ready={ready || undefined}
        style={{
          transform: scale < 0.995 ? `scale(${scale})` : undefined,
          visibility: ready ? "visible" : "hidden",
        }}
        className="demo-scale-enter flex max-w-none shrink-0 origin-center items-center justify-center"
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Synthetic cursor rehearsal overlay that glides between real interactive controls
 * inside a stage container and clicks/toggles them in a smooth loop.
 */
export function SyntheticCursorOverlay({
  containerRef,
  playing,
  seed = "demo",
  onStop,
}: {
  containerRef: React.RefObject<HTMLElement | null>;
  playing: boolean;
  seed?: string;
  onStop?: () => void;
}) {
  const [pos, setPos] = useState<{ x: number; y: number; down: boolean } | null>(
    null,
  );
  const tint = pickBySeed(seed, CURSOR_TINTS);
  const stop = useEffectEvent(() => onStop?.());

  useEffect(() => {
    if (!playing) return;

    let cancelled = false;
    let timer = 0;

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        timer = window.setTimeout(resolve, ms);
      });

    const run = async () => {
      await wait(160);
      const host = containerRef.current;
      if (!host || cancelled) return;

      const collectTargets = () => {
        const hostRect = host.getBoundingClientRect();
        const nodes = Array.from(
          host.querySelectorAll<HTMLElement>(INTERACTIVE_SELECTOR),
        ).filter((el) => {
          if (el.closest("[data-chrome]")) return false;
          const rect = el.getBoundingClientRect();
          if (rect.width < 6 || rect.height < 6) return false;
          if (
            rect.right < hostRect.left ||
            rect.left > hostRect.right ||
            rect.bottom < hostRect.top ||
            rect.top > hostRect.bottom
          ) {
            return false;
          }
          return true;
        });
        return nodes.slice(0, 6);
      };

      let step = 0;
      while (!cancelled) {
        const hostNow = containerRef.current;
        if (!hostNow) break;
        const targets = collectTargets();

        if (!targets.length) {
          const canvas = hostNow.querySelector<HTMLElement>("[data-interactive]");
          const rect = (canvas ?? hostNow).getBoundingClientRect();
          const hostRect = hostNow.getBoundingClientRect();
          const rx = 0.25 + ((step * 37) % 50) / 100;
          const ry = 0.25 + ((step * 23) % 45) / 100;
          step += 1;
          const x = rect.left - hostRect.left + rect.width * rx;
          const y = rect.top - hostRect.top + rect.height * ry;
          const clientX = rect.left + rect.width * rx;
          const clientY = rect.top + rect.height * ry;

          setPos({ x, y, down: false });
          await wait(460);
          if (cancelled) break;
          setPos({ x, y, down: true });
          if (canvas) {
            canvas.dispatchEvent(
              new PointerEvent("pointerdown", {
                bubbles: true,
                clientX,
                clientY,
                pointerId: 1,
                isPrimary: true,
                button: 0,
              }),
            );
          }
          await wait(140);
          if (cancelled) break;
          if (canvas) {
            canvas.dispatchEvent(
              new PointerEvent("pointerup", {
                bubbles: true,
                clientX,
                clientY,
                pointerId: 1,
                isPrimary: true,
                button: 0,
              }),
            );
          }
          setPos({ x, y, down: false });
          await wait(700);
          continue;
        }

        const target = targets[step % targets.length];
        step += 1;
        const hostRect = hostNow.getBoundingClientRect();
        const rect = target.getBoundingClientRect();
        const x = rect.left - hostRect.left + rect.width / 2;
        const y = rect.top - hostRect.top + rect.height / 2;

        // glide to target
        setPos({ x, y, down: false });
        await wait(540);
        if (cancelled) break;

        // press down
        setPos({ x, y, down: true });
        await wait(140);
        if (cancelled) break;

        // trigger real interaction
        if (target instanceof HTMLInputElement && target.type === "range") {
          const min = Number(target.min || 0);
          const max = Number(target.max || 100);
          const mid = min + (max - min) * (step % 2 === 0 ? 0.72 : 0.28);
          const setter = Object.getOwnPropertyDescriptor(
            HTMLInputElement.prototype,
            "value",
          )?.set;
          setter?.call(target, String(mid));
          target.dispatchEvent(new Event("input", { bubbles: true }));
          target.dispatchEvent(new Event("change", { bubbles: true }));
        } else {
          target.click();
        }

        await wait(130);
        if (cancelled) break;

        // release
        setPos({ x, y, down: false });
        await wait(950);
      }
    };

    void run();

    const host = containerRef.current;
    const stopOnUserPointer = (event: PointerEvent) => {
      if (event.isTrusted && !((event.target as Element)?.closest?.("[data-chrome]"))) {
        stop();
      }
    };
    host?.addEventListener("pointerdown", stopOnUserPointer, { capture: true });

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      host?.removeEventListener("pointerdown", stopOnUserPointer, {
        capture: true,
      });
    };
  }, [playing, containerRef]);

  if (!playing || !pos) return null;

  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      data-down={pos.down}
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${pos.down ? 0.86 : 1})`,
      }}
      className="rh-cursor pointer-events-none absolute left-0 top-0 z-30 size-8 -ml-[7px] -mt-[4px] drop-shadow-[0_2px_4px_rgba(0,0,0,0.32)] transition-transform duration-[460ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
    >
      <path
        d="M5.5 3.21V20.8c0 .45.54.67.85.35l4.86-4.86a.5.5 0 0 1 .35-.15h6.87a.5.5 0 0 0 .35-.85L6.35 2.85a.5.5 0 0 0-.85.35Z"
        fill={tint}
        stroke="#fff"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
    </svg>
  );
}
