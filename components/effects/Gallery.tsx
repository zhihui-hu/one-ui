"use client";

import { useState } from "react";
import { effects } from "./catalog";
import { useGallerySettings } from "@/components/galleries/Settings";
import { Check, Copy, RotateCw } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import InstallCommand from "@/components/Description/InstallCommand";
import { GlassSlider } from "@/components/ui/glass-slider";
import { VisualEffect, type EffectKind } from "@/components/ui/visual-effect";
import { playSound } from "@/lib/sounds";
import { useClipboard } from "@/lib/use-clipboard";

export default function Gallery({ selected = effects[0][0] }: { selected?: EffectKind }) {
  const { lang, m } = useI18n();
  const zh = lang === "zh";
  const index = effects.findIndex(([id]) => id === selected);
  const { speed, setSpeed, intensity, setIntensity, text, setText } = useGallerySettings();
  const [revision, setRevision] = useState(0);
  const [effect, en, cn, kind] = effects[index];
  const { copied, copy } = useClipboard();
  const title = zh ? cn : en;
  const adjustable = ["image-ripple", "ink-bloom", "dust-delete", "magnetic-dots", "dot-swarm", "dot-globe", "halftone-globe"].includes(effect);
  const usage = `import { VisualEffect } from "@/components/ui/visual-effect"

export function Demo() {
  return <VisualEffect effect="${effect}" speed={${speed}}${adjustable ? " intensity={" + intensity + "}" : ""}${kind === "Type" ? " text={" + JSON.stringify(text) + "}" : ""} />
}`;

  return (
    <main className="@container mx-auto w-full max-w-4xl px-2 py-4 md:px-6 md:py-6">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-runde text-2xl font-semibold tracking-tight">{title}</h1>
            <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
              {kind}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {kind === "3D" || kind === "Pointer"
              ? zh ? "移动指针或点击画布，观察点阵变化。" : "Move your pointer or tap the canvas to interact."
              : zh ? "点击画布或按回车键触发效果。" : "Tap the canvas or press Enter to trigger the effect."}
          </p>
        </div>
        <button
          type="button"
          className="cursor-pointer rounded-full bg-muted p-2.5 text-foreground/80 hover:text-foreground motion-safe:transition-transform motion-safe:active:scale-95"
          aria-label={zh ? "重置" : "Reset"}
          onClick={() => {
            playSound("softTap", { volume: 0.5 });
            setSpeed(1);
            setIntensity(1);
            setText("ONE UI");
            setRevision((v) => v + 1);
          }}
        >
          <RotateCw className="size-4" />
        </button>
      </div>

      <section className="min-w-0 space-y-5">
        <VisualEffect
          key={effect + revision}
          effect={effect}
          speed={speed}
          intensity={intensity}
          text={text}
          aria-label={title + (zh ? "，点击互动" : ", click to interact")}
        />
        <div className="flex flex-wrap items-center gap-5 rounded-2xl border p-4 text-xs">
          <div className="flex min-w-44 flex-1 flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">{zh ? "速度" : "Speed"}</span>
              <output className="font-mono font-medium tabular-nums">{speed.toFixed(2)}×</output>
            </div>
            <GlassSlider
              aria-label={zh ? "速度" : "Speed"}
              min={0.25}
              max={2}
              step={0.05}
              value={speed}
              onValueChange={setSpeed}
            />
          </div>
          {adjustable && (
            <div className="flex min-w-44 flex-1 flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">{zh ? "强度" : "Intensity"}</span>
                <output className="font-mono font-medium tabular-nums">{intensity.toFixed(2)}</output>
              </div>
              <GlassSlider
                aria-label={zh ? "强度" : "Intensity"}
                min={0.1}
                max={2}
                step={0.05}
                value={intensity}
                onValueChange={setIntensity}
              />
            </div>
          )}
          {kind === "Type" && (
            <input
              value={text}
              maxLength={9}
              onChange={(e) => setText(e.target.value)}
              aria-label={zh ? "显示文字" : "Text"}
              className="min-w-0 flex-1 rounded-lg bg-muted px-3 py-2"
            />
          )}
        </div>
        <div className="flex items-center justify-between gap-3">
          <code className="truncate text-xs text-muted-foreground">visual-effect / {effect}</code>
          <button
            type="button"
            onClick={() => {
              playSound("copy", { volume: 0.6 });
              void copy(usage);
            }}
            className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-foreground px-4 py-2 text-xs font-medium text-background motion-safe:transition-transform motion-safe:active:scale-95"
          >
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copied ? m.common.copied : zh ? "复制示例" : "Copy example"}
          </button>
        </div>
        <InstallCommand item={{ registry: "visual-effect" }} />
      </section>
    </main>
  );
}
