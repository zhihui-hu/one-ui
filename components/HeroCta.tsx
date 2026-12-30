"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Squircle } from "@squircle-js/react";
import { motion, useReducedMotion } from "motion/react";
import useMeasure from "react-use-measure";
import CopyButton from "@/components/CopyButton";
import HeroGlassEntry from "@/components/HeroGlassEntry";
import { REGISTRY_URL, registryItemUrl } from "@/lib/site";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";
import { useI18n } from "@/components/i18n/I18nProvider";

const INSTALL_COMMAND = `npx shadcn@latest add ${registryItemUrl("fluid-orb")}`;
const REGISTRY_BASE = REGISTRY_URL.replace("{name}.json", "");
const TUNE = {
  tones: 0.15,
  linger: 0.3,
  sink: 1,
  beat: 380,
  ripple: 0,
  wave: { rimStrength: 0, hairlineOpacity: 0, particleCount: 0 },
};
const DOCS_RENDER_TIMEOUT = 3000;

const spring = { type: "spring", stiffness: 300, damping: 22 } as const;

const GROW_PX = 18;
const SIDE_SHIFT = GROW_PX / 2;

function waitForDocs(navigate: () => void, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const hasDocs = () => Boolean(document.querySelector('[data-slot="component-docs"]'));
    if (hasDocs()) {
      resolve();
      return;
    }
    const finish = () => {
      observer.disconnect();
      window.clearTimeout(timeout);
      signal.removeEventListener("abort", finish);
      resolve();
    };
    const observer = new MutationObserver(() => {
      if (hasDocs()) finish();
    });
    const timeout = window.setTimeout(finish, DOCS_RENDER_TIMEOUT);
    observer.observe(document.body, { childList: true, subtree: true });
    signal.addEventListener("abort", finish, { once: true });
    navigate();
  });
}

async function playFallbackWave(
  { x, y }: { x: number; y: number },
  signal: AbortSignal,
  navigate: () => Promise<void>,
) {
  const ring = document.createElement("div");
  if (typeof ring.animate !== "function") return navigate();
  playSound("waveRipple", { volume: 0.8, echo: 0.3 });

  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );
  ring.setAttribute("aria-hidden", "true");
  Object.assign(ring.style, {
    position: "fixed",
    pointerEvents: "none",
    zIndex: "2147483000",
    left: `${x - radius}px`,
    top: `${y - radius}px`,
    width: `${radius * 2}px`,
    height: `${radius * 2}px`,
    borderRadius: "50%",
    border: "3px solid var(--primary)",
  });
  document.body.append(ring);
  const animation = ring.animate(
    [
      { transform: "scale(0.03)", opacity: 0.85 },
      { transform: "scale(1)", opacity: 0 },
    ],
    { duration: 580, easing: "cubic-bezier(0.2, 0.65, 0.25, 1)" },
  );
  const cancel = () => animation.cancel();
  signal.addEventListener("abort", cancel, { once: true });
  const finished = animation.finished.catch(() => {}).finally(() => ring.remove());
  try {
    await animation.ready;
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    if (!signal.aborted) await Promise.all([navigate(), finished]);
  } catch {
    // leaving the page cancels the animation
  } finally {
    signal.removeEventListener("abort", cancel);
    ring.remove();
  }
}

function StretchSquircleBg({
  hovered,
  className,
  bgClassName,
}: {
  hovered: boolean;
  className?: string;
  bgClassName: string;
}) {
  const reduceMotion = useReducedMotion();
  const [ref, bounds] = useMeasure();
  const scaleX =
    hovered && !reduceMotion && bounds.width > 0
      ? (bounds.width + GROW_PX) / bounds.width
      : 1;

  return (
    <motion.div
      ref={ref}
      initial={false}
      animate={{ scaleX }}
      transition={spring}
      className={cn("absolute inset-0", className)}
    >
      <Squircle asChild cornerRadius={16} cornerSmoothing={1}>
        <div className={cn("size-full", bgClassName)} />
      </Squircle>
    </motion.div>
  );
}

export default function HeroCta() {
  const reduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState<"pill" | "cta" | null>(null);
  const shift = (px: number) => (reduceMotion ? 0 : px);
  const { m, href } = useI18n();
  const router = useRouter();
  const opening = useRef<{ controller: AbortController; navigating: boolean } | null>(null);
  const [sliderKey, setSliderKey] = useState(0);
  const destination = href("/components");

  useEffect(() => {
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) setSliderKey((key) => key + 1);
    };
    window.addEventListener("pageshow", restore);
    return () => {
      window.removeEventListener("pageshow", restore);
      if (!opening.current?.navigating) opening.current?.controller.abort();
    };
  }, []);

  const warmDocs = () => {
    router.prefetch(destination);
  };

  const warmSlider = () => {
    router.prefetch(destination);
    void import("@/components/liquid-glass/glass-sweep");
  };

  async function openDocs(origin: Element, holdConfirmation = false) {
    if (opening.current) return;
    const attempt = { controller: new AbortController(), navigating: false };
    opening.current = attempt;
    const { signal } = attempt.controller;
    const cancel = () => attempt.controller.abort();
    const cleanup = () => {
      window.removeEventListener("popstate", cancel);
      window.removeEventListener("pagehide", cancel);
      signal.removeEventListener("abort", cleanup);
      if (opening.current === attempt) opening.current = null;
    };
    window.addEventListener("popstate", cancel);
    window.addEventListener("pagehide", cancel);
    signal.addEventListener("abort", cleanup, { once: true });
    router.prefetch(destination);
    const navigate = async () => {
      if (attempt.navigating || signal.aborted || !origin.isConnected) return;
      attempt.navigating = true;
      setSliderKey((key) => key + 1);
      await waitForDocs(() => router.push(destination), signal);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      await navigate().finally(cleanup);
      return;
    }

    let sweepMod: typeof import("@/components/liquid-glass/glass-sweep");
    try {
      sweepMod = await import("@/components/liquid-glass/glass-sweep");
    } catch (error) {
      console.warn("[one-ui] Glass sweep unavailable", error);
      await navigate().finally(cleanup);
      return;
    }
    if (signal.aborted || !origin.isConnected) {
      cleanup();
      return;
    }
    const { SWEEP, sweepFrom, sweepPage } = sweepMod;
    const work = holdConfirmation
      ? new Promise<void>((resolve) => window.setTimeout(resolve, SWEEP.gather))
      : Promise.resolve();

    const source = sweepFrom(origin, "center");
    const finishOpening = async (played: boolean) => {
      try {
        if (attempt.navigating || signal.aborted) return;
        if (played) {
          await navigate();
        } else if (origin.isConnected) {
          await playFallbackWave(source.at, signal, navigate);
        }
      } finally {
        cleanup();
      }
    };
    let started = false;
    try {
      started = sweepPage({
        ...source,
        under: null,
        colors: null,
        tune: TUNE,
        work,
        change: () => navigate().finally(cleanup),
      });
    } catch (error) {
      console.warn("[one-ui] Glass sweep unavailable", error);
    }
    if (!started) void finishOpening(false);
    return work;
  }

  return (
    <div className="mt-5 flex min-w-[min(21rem,calc(100vw-3rem))] flex-col items-center justify-center gap-x-3 gap-y-4 sm:flex-row sm:flex-wrap md:mt-7 md:min-w-104 md:gap-y-5">
      <div
        onPointerEnter={warmSlider}
        onPointerDown={warmSlider}
        onFocus={warmSlider}
        className="mb-4 flex h-(--hero-slide-height) w-full basis-full items-center justify-center [--hero-slide-height:4rem] min-[375px]:[--hero-slide-height:4.75rem] md:mb-8"
      >
        <HeroGlassEntry
          key={sliderKey}
          onOpenDocs={(slider) => openDocs(slider, true)}
        />
      </div>
      <motion.div
        initial={false}
        animate={{ x: hovered === "cta" ? shift(-SIDE_SHIFT) : 0 }}
        transition={spring}
        onHoverStart={() => setHovered("pill")}
        onHoverEnd={() => setHovered((h) => (h === "pill" ? null : h))}
        className="relative min-w-0 max-w-[75vw] sm:max-w-full"
      >
        <StretchSquircleBg
          hovered={hovered === "pill"}
          className="drop-shadow-xs dark:drop-shadow-none"
          bgClassName="bg-muted/80 ring-1 ring-black/[0.06] dark:bg-neutral-900 dark:ring-white/[0.08]"
        />
        <CopyButton
          value={INSTALL_COMMAND}
          label={m.common.copyCommand}
          className="relative h-12 w-full max-w-full flex-row-reverse gap-2 px-4 text-neutral-400 hover:text-neutral-900 sm:w-auto sm:pl-5 dark:text-white/50 dark:hover:text-white"
        >
          <code className="min-w-0 flex-1 truncate font-mono text-xs font-semibold text-neutral-900 sm:flex-none sm:text-sm dark:text-white">
            npx shadcn@latest add {REGISTRY_BASE}
            <span className="font-normal text-neutral-400 dark:text-white/50">
              fluid-orb.json
            </span>
          </code>
        </CopyButton>
      </motion.div>

      <motion.div
        initial={false}
        animate={{ x: hovered === "pill" ? shift(SIDE_SHIFT) : 0 }}
        transition={spring}
        onHoverStart={() => setHovered("cta")}
        onHoverEnd={() => setHovered((h) => (h === "cta" ? null : h))}
        className="group relative shrink-0"
      >
        <StretchSquircleBg
          hovered={hovered === "cta"}
          bgClassName="bg-primary transition-colors duration-150 ease-out group-hover:bg-primary-hover"
        />
        <Link
          href={destination}
          prefetch={false}
          onPointerEnter={warmDocs}
          onFocus={warmDocs}
          onClick={() => playSound("tap", { volume: 0.6 })}
          className="relative flex h-12 items-center px-6 font-runde text-sm font-medium text-primary-foreground"
        >
          {m.home.quickStart}
        </Link>
      </motion.div>
    </div>
  );
}
