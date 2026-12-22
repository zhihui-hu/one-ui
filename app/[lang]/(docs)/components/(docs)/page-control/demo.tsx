"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  PageControl,
  type PageControlBackgroundStyle,
} from "@/components/ui/page-control";
import { cn } from "@/lib/utils";

const SLIDES = [
  {
    title: "Alpine Morning",
    subtitle: "Crisp mist over granite ridges",
    gradient: "from-sky-500 via-blue-500 to-indigo-600",
  },
  {
    title: "Pacific Dusk",
    subtitle: "Warm horizon after low tide",
    gradient: "from-amber-400 via-orange-500 to-rose-600",
  },
  {
    title: "Cedar Trail",
    subtitle: "Filtered light through canopy",
    gradient: "from-emerald-400 via-teal-500 to-cyan-600",
  },
  {
    title: "Velvet Night",
    subtitle: "Clear sky above the ridge",
    gradient: "from-violet-500 via-purple-600 to-indigo-700",
  },
  {
    title: "Sandstone",
    subtitle: "Late sun across canyon walls",
    gradient: "from-rose-400 via-pink-500 to-fuchsia-600",
  },
  {
    title: "Glacier Melt",
    subtitle: "Pale blue water in spring",
    gradient: "from-cyan-400 via-sky-500 to-blue-600",
  },
  {
    title: "Meadow Gold",
    subtitle: "Tall grass leaning in the wind",
    gradient: "from-lime-400 via-emerald-500 to-teal-600",
  },
  {
    title: "Ember Glow",
    subtitle: "Quiet warmth at camp",
    gradient: "from-orange-400 via-red-500 to-rose-600",
  },
  {
    title: "Harbor Fog",
    subtitle: "Soft bells along the pier",
    gradient: "from-slate-400 via-zinc-500 to-neutral-700",
  },
  {
    title: "Orchid Haze",
    subtitle: "Twilight over coastal hills",
    gradient: "from-fuchsia-400 via-purple-500 to-violet-600",
  },
  {
    title: "Tide Pool",
    subtitle: "Still reflections at noon",
    gradient: "from-teal-400 via-cyan-500 to-sky-600",
  },
  {
    title: "First Snow",
    subtitle: "Fresh powder on pine needles",
    gradient: "from-indigo-400 via-blue-500 to-slate-600",
  },
] as const;

const COUNT_OPTIONS = [5, 12] as const;
const BACKGROUND_OPTIONS: PageControlBackgroundStyle[] = [
  "automatic",
  "prominent",
  "minimal",
];

export default function Demo() {
  const reduced = useReducedMotion() ?? false;
  const [count, setCount] = useState<number>(5);
  const [page, setPage] = useState(0);
  const [backgroundStyle, setBackgroundStyle] =
    useState<PageControlBackgroundStyle>("automatic");

  const activeIndex = Math.min(page, count - 1);
  const slide = SLIDES[activeIndex];

  const handleCountChange = (nextCount: number) => {
    setCount(nextCount);
    setPage((prev) => Math.min(prev, nextCount - 1));
  };

  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 px-5 py-8">
      <div className="w-full max-w-xs space-y-4">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl shadow-md ring-1 ring-black/[0.08] dark:ring-white/[0.1]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeIndex}
              initial={reduced ? false : { opacity: 0.35, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduced ? undefined : { opacity: 0.35, scale: 1.02 }}
              transition={
                reduced ? { duration: 0 } : { duration: 0.22, ease: "easeOut" }
              }
              className={cn(
                "flex h-full w-full flex-col justify-between bg-gradient-to-br p-5 text-white",
                slide.gradient,
              )}
            >
              <div className="flex items-center justify-between text-xs font-medium text-white/80">
                <span>Gallery</span>
                <span className="tabular-nums">
                  {activeIndex + 1} / {count}
                </span>
              </div>
              <div>
                <p className="text-lg font-semibold tracking-tight">
                  {slide.title}
                </p>
                <p className="text-xs text-white/80">{slide.subtitle}</p>
              </div>
            </motion.div>
          </AnimatePresence>

          <button
            type="button"
            aria-label="Previous slide"
            disabled={activeIndex === 0}
            onClick={() => setPage((prev) => Math.max(0, prev - 1))}
            className="absolute left-2.5 top-1/2 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/20 text-white backdrop-blur-md transition hover:bg-black/35 disabled:pointer-events-none disabled:opacity-0"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            disabled={activeIndex === count - 1}
            onClick={() => setPage((prev) => Math.min(count - 1, prev + 1))}
            className="absolute right-2.5 top-1/2 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/20 text-white backdrop-blur-md transition hover:bg-black/35 disabled:pointer-events-none disabled:opacity-0"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>

        <div className="flex flex-col items-center gap-2">
          <PageControl
            count={count}
            value={activeIndex}
            onValueChange={setPage}
            backgroundStyle={backgroundStyle}
          />
          <p className="text-xs text-muted-foreground">
            Tap dots or press and drag horizontally to scrub
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
        <div className="inline-flex items-center rounded-full bg-secondary p-0.5">
          {COUNT_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => handleCountChange(option)}
              className={cn(
                "cursor-pointer rounded-full px-2.5 py-1 font-medium transition-colors",
                count === option
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {option} pages
            </button>
          ))}
        </div>

        <div className="inline-flex items-center rounded-full bg-secondary p-0.5">
          {BACKGROUND_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setBackgroundStyle(option)}
              className={cn(
                "cursor-pointer rounded-full px-2.5 py-1 font-medium capitalize transition-colors",
                backgroundStyle === option
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
