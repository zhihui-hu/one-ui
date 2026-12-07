"use client";

import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { GlassSlider } from "@/components/ui/glass-slider";

export default function Demo() {
  const { m } = useI18n();
  const [value, setValue] = useState(40);

  return (
    <div className="grid h-full place-items-center px-5">
      <GlassSlider
        className="max-w-sm"
        label={m.demos.interactionkit.slider.label}
        value={value}
        onValueChange={setValue}
        startIcon={<Moon className="size-4" />}
        endIcon={<Sun className="size-4" />}
      />
    </div>
  );
}
