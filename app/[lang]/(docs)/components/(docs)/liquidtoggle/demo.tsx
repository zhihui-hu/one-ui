"use client";

import { useState } from "react";
import { LiquidToggle } from "@/components/ui/liquid-toggle";
import { useI18n } from "@/components/i18n/I18nProvider";

export default function LiquidToggleDemo() {
  const { m } = useI18n();
  const t = m.demos.liquidtoggle;
  const [checked, setChecked] = useState(true);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-6 font-runde">
      <LiquidToggle
        size="lg"
        checked={checked}
        onCheckedChange={setChecked}
        sound
        aria-label={t.ariaLabel}
      />
      <p className="text-[13px] font-medium text-[#868593]">
        {checked ? t.on : t.off}
      </p>
    </div>
  );
}
