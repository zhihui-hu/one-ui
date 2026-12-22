"use client";

import { useState } from "react";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import { useI18n } from "@/components/i18n/I18nProvider";
import { MorphPopover } from "@/components/ui/morph-popover";

const sizes = {
  small: "text-sm",
  medium: "text-base",
  large: "text-xl",
};

const options = ["small", "medium", "large"] as const;

export default function Demo() {
  const { m } = useI18n();
  const t = m.demos.interactionkit.popover;
  const [size, setSize] = useState<(typeof options)[number]>("medium");

  return (
    <div className="grid h-full place-items-center px-4">
      <div className="flex max-w-sm flex-col items-center gap-6 text-center">
        <p className={`leading-relaxed text-foreground ${sizes[size]}`}>{t.preview}</p>
        <MorphPopover
          label={t.label}
          trigger={<>{t.label} <span aria-hidden className="opacity-60">Aa</span></>}
        >
          {(close) => (
            <div className="space-y-1">
              <p className="px-2 pb-1 text-xs font-semibold text-muted-foreground">{t.label}</p>
              <GlassTabs<(typeof options)[number]>
                aria-label={t.label}
                size="sm"
                value={size}
                options={options.map((value) => ({ value, label: t.options[value] }))}
                onValueChange={setSize}
                onClick={(event) => {
                  if (event.target instanceof Element && event.target.closest("button")) close();
                }}
                className="grid w-full grid-cols-3 [&>button]:px-2"
              />
            </div>
          )}
        </MorphPopover>
      </div>
    </div>
  );
}
