"use client";

import { useI18n } from "@/components/i18n/I18nProvider";
import { GlassCard } from "@/components/liquid-glass/glass-card";

export default function Demo() {
  const { m } = useI18n();
  const t = m.demos.liquidglass.card;

  return (
    <div className="grid h-full place-items-center px-6">
      <div className="relative grid aspect-4/3 w-full max-w-md place-items-center overflow-hidden rounded-3xl bg-[#faf0e7] dark:bg-[#261c19]">
        <div
          aria-hidden="true"
          className="absolute top-[15%] left-[12%] h-3/5 w-2/5 rounded-full bg-[#f37a46]"
        />
        <div
          aria-hidden="true"
          className="absolute right-[13%] bottom-[14%] h-2/5 w-[45%] rounded-full bg-[#7e91d8]"
        />
        <GlassCard tint={0.45} className="w-3/5 max-w-54 p-4 sm:p-6">
          <p className="text-sm font-medium">{t.label}</p>
          <p className="mt-2 font-runde text-3xl font-semibold tabular-nums">
            25:00
          </p>
        </GlassCard>
      </div>
    </div>
  );
}
