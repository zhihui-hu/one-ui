"use client";

import { useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { GlassTabs } from "@/components/ui/glass-tab-bar";

const options = ["day", "week", "month", "year"] as const;
type Range = (typeof options)[number];

export default function Demo() {
  const { m } = useI18n();
  const t = m.demos.interactionkit.tabs;
  const [value, setValue] = useState<Range>("week");

  return (
    <div className="grid h-full place-items-center px-4">
      <GlassTabs
        aria-label={t.label}
        value={value}
        onValueChange={setValue}
        options={options.map((option) => ({ value: option, label: t[option] }))}
      />
    </div>
  );
}
