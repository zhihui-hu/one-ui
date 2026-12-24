"use client";

import { useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { ColorPicker } from "@/components/ui/color-picker";

export default function Demo() {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const [color, setColor] = useState("#0088ff");

  return (
    <div className="grid h-full place-items-center p-6">
      <div className="flex flex-col items-center gap-4">
        <ColorPicker value={color} onValueChange={setColor} showAlpha />
        <div className="flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs text-muted-foreground shadow-2xs">
          <span
            aria-hidden="true"
            className="size-3 rounded-full border border-black/10 dark:border-white/15"
            style={{ backgroundColor: color }}
          />
          <span>{zh ? "当前颜色:" : "Selected:"}</span>
          <code className="font-mono text-foreground uppercase">{color}</code>
        </div>
      </div>
    </div>
  );
}
