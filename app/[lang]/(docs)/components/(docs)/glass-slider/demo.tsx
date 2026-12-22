"use client";

import { useState } from "react";
import { Moon, Sun, Volume1, Volume2 } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { GlassSlider } from "@/components/ui/glass-slider";

export default function Demo() {
  const { m } = useI18n();
  const [brightness, setBrightness] = useState(40);
  const [volume, setVolume] = useState(45);
  const labels = m.demos.interactionkit.slider;

  return (
    <div className="flex h-full flex-col items-center justify-center px-3">
      <div className="grid w-full max-w-md gap-6 md:rounded-3xl md:border md:border-foreground/10 md:bg-background md:p-6 md:shadow-sm md:dark:bg-[#1C1C1E]">
        <GlassSlider
          label={labels.label}
          value={brightness}
          onValueChange={setBrightness}
          startIcon={<Moon className="size-4" />}
          endIcon={<Sun className="size-4" />}
        />
        <GlassSlider
          variant="thumbless"
          label={labels.volume}
          value={volume}
          onValueChange={setVolume}
          startIcon={<Volume1 className="size-4" />}
          endIcon={<Volume2 className="size-4" />}
        />
      </div>
    </div>
  );
}
