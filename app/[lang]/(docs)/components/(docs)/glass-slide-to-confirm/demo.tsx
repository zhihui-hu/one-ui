"use client";

import { AlarmClock } from "lucide-react";
import { useSyncExternalStore } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { GlassSlideToConfirm } from "@/components/liquid-glass/glass-slide-to-confirm";

function subscribeToClock(onChange: () => void) {
  const id = window.setInterval(onChange, 1000);
  return () => window.clearInterval(id);
}

function readClock() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
}

export default function Demo() {
  const { m } = useI18n();
  const t = m.demos.liquidglass.slide;
  const time = useSyncExternalStore(subscribeToClock, readClock, () => "");

  return (
    <div className="grid h-full w-full place-items-center px-6">
      <div className="@container w-full max-w-2xl">
        <div className="flex flex-col items-center gap-8 @lg:flex-row @lg:justify-between">
          <div className="flex flex-col items-center @lg:items-start">
            <p className="flex items-center gap-2 text-lg text-neutral-600 dark:text-neutral-400">
              <AlarmClock aria-hidden className="size-5" />
              <span>
                <span className="font-light">{t.alarmLead}</span>
                <span className="font-cal">{t.wakeUp}</span>
              </span>
            </p>
            <p className={`mt-1 text-7xl font-semibold tracking-tight text-neutral-900 tabular-nums dark:text-white ${time ? "" : "invisible"}`}>
              {time || "00:00"}
            </p>
          </div>
          <div className="flex w-full min-w-72 max-w-72 flex-col gap-3">
            <button
              type="button"
              className="h-24 w-full cursor-pointer rounded-full bg-primary text-xl font-semibold text-primary-foreground transition-transform duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-safe:active:scale-[0.97]"
            >
              {t.snooze}
            </button>
            <GlassSlideToConfirm
              size="xl"
              fill={false}
              mirror
              icon={<span className="size-7 rounded-[6px] bg-current" />}
              fillClassName="bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
              successLabel={t.done}
              resetAfter={2600}
              onConfirm={() => undefined}
            >
              {t.label}
            </GlassSlideToConfirm>
          </div>
        </div>
      </div>
    </div>
  );
}
