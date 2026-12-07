"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/components/i18n/I18nProvider";
import { GlassSlideToConfirm } from "@/components/liquid-glass/glass-slide-to-confirm";
import {
  SWEEP,
  pullPage,
  sweepFrom,
  sweepPage,
} from "@/components/liquid-glass/glass-sweep";

const TUNE = { edge: 30, tones: 0.15, linger: 0.3, sink: 1, beat: 380 };
const SWEEP_START_TIMEOUT = SWEEP.gather + TUNE.beat + SWEEP.snap + 1000;
const SUCCESS_HOLD_WITHOUT_SWEEP = 520;
const DOCS_RENDER_TIMEOUT = 3000;

function waitForDocs(navigate: () => void) {
  return new Promise<void>((resolve) => {
    const finish = () => {
      observer.disconnect();
      window.clearTimeout(timeout);
      resolve();
    };
    const observer = new MutationObserver(() => {
      if (document.getElementById("component-docs")) finish();
    });
    const timeout = window.setTimeout(finish, DOCS_RENDER_TIMEOUT);
    observer.observe(document.body, { childList: true, subtree: true });
    navigate();
  });
}

export default function HeroGlassEntry() {
  const { m, href } = useI18n();
  const router = useRouter();
  const control = useRef<HTMLDivElement>(null);
  const fallback = useRef<number | undefined>(undefined);
  const destination = href("/components");

  useEffect(() => {
    const slider = control.current?.querySelector('[role="slider"]');
    const stop = slider && pullPage(slider, "center");
    return () => {
      window.clearTimeout(fallback.current);
      stop?.();
    };
  }, []);

  async function openDocs() {
    const slider = control.current?.querySelector('[role="slider"]');
    router.prefetch(destination);
    const work = new Promise<void>((resolve) => {
      window.setTimeout(resolve, SWEEP.gather);
    });
    let navigating = false;
    if (
      slider &&
      sweepPage({
        ...sweepFrom(slider, "center"),
        under: null,
        colors: null,
        tune: TUNE,
        work,
        change: () => {
          window.clearTimeout(fallback.current);
          if (!navigating && slider.isConnected) {
            navigating = true;
            return waitForDocs(() => router.push(destination));
          }
        },
      })
    ) {
      // keep navigation available if the rendering context disappears before the transition starts
      fallback.current = window.setTimeout(() => {
        if (!navigating && slider.isConnected) {
          navigating = true;
          window.location.assign(destination);
        }
      }, SWEEP_START_TIMEOUT);
      return work;
    }
    await work;
    if (!control.current?.isConnected) return;
    fallback.current = window.setTimeout(() => {
      if (control.current?.isConnected) router.push(destination);
    }, SUCCESS_HOLD_WITHOUT_SWEEP);
  }

  return (
    <div
      ref={control}
      data-sweep-keep=""
      className="-m-8 box-content w-full max-w-84 p-8 [&>[role=slider]]:h-(--hero-slide-height) md:max-w-104"
    >
      <GlassSlideToConfirm
        size="lg"
        fill={false}
        className="[&>[data-glass-slide=label]]:inset-x-(--hero-slide-height) [&>[data-glass-slide=thumb]]:size-[calc(var(--hero-slide-height)-0.5rem)] min-[375px]:text-lg min-[375px]:[&_[data-glass-slide=thumb]_svg]:size-7"
        onConfirm={openDocs}
        pendingLabel={m.home.openingDocs}
        successLabel={m.home.openingDocs}
      >
        {m.home.slideToDocs}
      </GlassSlideToConfirm>
    </div>
  );
}
