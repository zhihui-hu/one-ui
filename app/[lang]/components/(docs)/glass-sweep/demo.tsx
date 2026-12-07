"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useI18n } from "@/components/i18n/I18nProvider";
import { GlassSlideToConfirm } from "@/components/liquid-glass/glass-slide-to-confirm";
import {
  pullPage,
  sweepFrom,
  sweepPage,
} from "@/components/liquid-glass/glass-sweep";

const COLORS = ["#6c2f24", "#e76032", "#f8ad76", "#ffe5c6"];
const TUNE = {
  gather: 400,
  beat: 140,
  snap: 300,
  sink: 1,
  ripple: 0,
  wave: { rimStrength: 0, hairlineOpacity: 0 },
};

export default function Demo() {
  const { m } = useI18n();
  const t = m.demos.liquidglass.sweep;
  const [revealed, setRevealed] = useState(false);
  const control = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (revealed) return;
    const slider = control.current?.querySelector('[role="slider"]');
    if (slider) return pullPage(slider, "center");
  }, [revealed]);

  function open() {
    const slider = control.current?.querySelector('[role="slider"]');
    if (
      slider &&
      sweepPage({
        ...sweepFrom(slider, "center"),
        under: null,
        colors: COLORS,
        tune: TUNE,
        work: Promise.resolve(),
        change: () => flushSync(() => setRevealed(true)),
      })
    ) {
      return;
    }
    setRevealed(true);
  }

  return (
    <section
      className={`absolute inset-0 grid place-items-center overflow-hidden rounded-[inherit] px-6 [corner-shape:inherit] ${revealed ? "bg-[#fff0e4] dark:bg-[#32221d]" : "bg-card"}`}
    >
      <div className="relative flex w-full max-w-sm flex-col items-center gap-7 text-center">
        <h2
          aria-live="polite"
          className="font-runde text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          {revealed ? t.revealed : t.title}
        </h2>
        {revealed ? (
          <button
            type="button"
            className="rounded-full border border-foreground/15 bg-background px-4 py-2 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
            onClick={() => setRevealed(false)}
          >
            {t.reset}
          </button>
        ) : (
          <div ref={control} data-sweep-keep="" className="w-full max-w-xs">
            <GlassSlideToConfirm
              size="lg"
              fill={false}
              hint={false}
              shimmer={false}
              onConfirm={open}
              successLabel={t.opening}
            >
              {t.label}
            </GlassSlideToConfirm>
            <button
              type="button"
              className="mt-4 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              onClick={() => setRevealed(true)}
            >
              {t.skip}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
