"use client";

import { useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { GlassTabs } from "@/components/ui/glass-tab-bar";

const DISTANCES = [8.4, 42.6, 176.2, 1920];

export default function Demo() {
  const { lang, m } = useI18n();
  const { label, options, descriptions } = m.demos.liquidglass.lens;
  const [value, setValue] = useState(0);
  const distance = new Intl.NumberFormat(lang).format(DISTANCES[value]);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-8 bg-neutral-100 px-5 dark:bg-neutral-950">
      <output className="flex flex-col items-center gap-2 text-center">
        <span className="flex items-baseline gap-1.5 font-runde font-semibold tracking-tight tabular-nums text-neutral-950 dark:text-white">
          <span className="text-5xl sm:text-6xl">{distance}</span>
          <span className="text-xl text-neutral-600 dark:text-neutral-400">km</span>
        </span>
        <span className="text-sm font-medium text-neutral-600 dark:text-neutral-300">
          {descriptions[value]}
        </span>
      </output>
      <GlassTabs
        aria-label={label}
        size="lg"
        value={String(value)}
        onValueChange={(next) => setValue(Number(next))}
        options={options.map((label, index) => ({ value: String(index), label }))}
        className="grid grid-cols-4 bg-neutral-300/65 dark:bg-neutral-800 [&>button]:px-2.5 sm:[&>button]:px-5"
      />
    </div>
  );
}
