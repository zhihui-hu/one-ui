"use client";

import { useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { GlassButtonGroup } from "@/components/ui/glass-button-group";

const alignment = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

const options = ["left", "center", "right"] as const;

export default function Demo() {
  const { m } = useI18n();
  const t = m.demos.interactionkit.toolbar;
  const [value, setValue] = useState<(typeof options)[number]>("center");

  return (
    <div className="grid h-full place-items-center px-4">
      <div className="relative flex w-full max-w-sm flex-col items-center gap-6 overflow-hidden rounded-3xl bg-[#f4eee8] p-5 dark:bg-[#282124]">
        <div aria-hidden className="absolute -left-10 -bottom-16 size-44 rounded-full bg-orange-300 dark:bg-orange-900" />
        <div aria-hidden className="absolute -right-12 top-6 size-40 rounded-full bg-rose-200 dark:bg-rose-950" />
        <p className={`relative w-full rounded-xl bg-background/90 p-4 text-sm leading-relaxed text-foreground ${alignment[value]}`}>
          {t.preview}
        </p>
        <GlassButtonGroup
          label={t.label}
          material="clear"
          items={options.map((option) => ({
            id: option,
            label: t.options[option],
            pressed: option === value,
            onClick: () => setValue(option),
          }))}
        />
      </div>
    </div>
  );
}
