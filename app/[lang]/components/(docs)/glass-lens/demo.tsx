"use client";

import { useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { GlassLens } from "@/components/liquid-glass/glass-lens";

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
      <div
        role="radiogroup"
        aria-label={label}
        data-glass-host=""
        className="relative isolate grid grid-cols-4 gap-1 rounded-full bg-neutral-300/65 p-1 dark:bg-neutral-800"
      >
        <GlassLens value={value} />
        {options.map((option, index) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={index === value}
            tabIndex={index === value ? 0 : -1}
            className="relative h-10 min-w-12 rounded-full px-2.5 text-sm font-medium text-neutral-600 select-none outline-none aria-checked:font-semibold aria-checked:text-neutral-950 focus-visible:ring-2 focus-visible:ring-ring sm:px-5 dark:text-neutral-300 dark:aria-checked:text-white"
            onClick={() => setValue(index)}
            onKeyDown={(event) => {
              let step: number;
              switch (event.key) {
                case "ArrowUp":
                case "ArrowLeft":
                  step = -1;
                  break;
                case "ArrowDown":
                case "ArrowRight":
                  step = 1;
                  break;
                default:
                  return;
              }
              event.preventDefault();
              const next = (index + step + options.length) % options.length;
              setValue(next);
              const radios =
                event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
                  '[role="radio"]',
                );
              radios?.[next]?.focus();
            }}
          >
            {index === value && (
              <span
                aria-hidden="true"
                data-glass-highlight=""
                className="absolute inset-0 rounded-full bg-white shadow-sm ring-1 ring-black/5 [[data-glass-moving]_&]:opacity-0 dark:bg-neutral-600 dark:ring-white/10"
              />
            )}
            <span className="relative z-20">{option}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
