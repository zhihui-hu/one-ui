"use client";

import * as React from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import { Lightboard } from "@/components/ui/lightboard";

const COLORS = ["#38bdf8", "#34d399", "#fbbf24", "#fb7185"] as const;
const PRESETS = ["ONE UI", "SHIP FAST", "READY 24/7"] as const;

export default function Demo() {
  const { lang } = useI18n();
  const isZh = lang === "zh";
  const [text, setText] = React.useState<string>(PRESETS[0]);
  const [color, setColor] = React.useState<string>(COLORS[0]);
  const [speed, setSpeed] = React.useState(85);
  const [interactive, setInteractive] = React.useState(true);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 px-6 py-4">
      <div className="w-full max-w-xl">
        <Lightboard
          text={text}
          rows={9}
          cols={36}
          speed={speed}
          color={color}
          interactive={interactive}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {PRESETS.map((preset) => (
          <Button
            key={preset}
            type="button"
            size="sm"
            variant={text === preset ? "default" : "outline"}
            onClick={() => setText(preset)}
          >
            {preset}
          </Button>
        ))}

        <Button
          type="button"
          size="sm"
          variant={speed === 0 ? "outline" : "secondary"}
          onClick={() => setSpeed((prev) => (prev === 0 ? 85 : 0))}
        >
          {speed === 0
            ? isZh
              ? "静止显示"
              : "Static"
            : isZh
              ? "滚动显示"
              : "Scrolling"}
        </Button>

        <Button
          type="button"
          size="sm"
          variant={interactive ? "secondary" : "outline"}
          onClick={() => setInteractive((prev) => !prev)}
        >
          {interactive
            ? isZh
              ? "可绘制点阵"
              : "Paint on"
            : isZh
              ? "仅展示"
              : "Paint off"}
        </Button>

        <div className="flex items-center gap-1.5 pl-1">
          {COLORS.map((swatch) => (
            <button
              key={swatch}
              type="button"
              aria-label={swatch}
              onClick={() => setColor(swatch)}
              className="size-5 cursor-pointer rounded-full ring-offset-2 ring-offset-background motion-safe:transition-transform motion-safe:hover:scale-110"
              style={{
                backgroundColor: swatch,
                boxShadow:
                  color === swatch ? `0 0 0 2px ${swatch}` : undefined,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
