"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { effects, effectPages } from "./catalog";
import { useGallerySettings } from "@/components/galleries/Settings";
import { Check, Copy, RotateCw } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import InstallCommand from "@/components/Description/InstallCommand";
import { VisualEffect, type EffectKind } from "@/components/ui/visual-effect";
import { useClipboard } from "@/lib/use-clipboard";

export default function Gallery({ selected = effects[0][0] }: { selected?: EffectKind }) {
  const { lang, m, href } = useI18n();
  const zh = lang === "zh";
  const index = effects.findIndex(([id]) => id === selected);
  const { speed, setSpeed, intensity, setIntensity, text, setText } = useGallerySettings();
  const [revision, setRevision] = useState(0);
  const list = useRef<HTMLElement>(null);

  useEffect(() => {
    const nav = list.current;
    const current = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !current || nav.scrollWidth <= nav.clientWidth) return;
    const item = current.getBoundingClientRect();
    const bounds = nav.getBoundingClientRect();
    if (item.left < bounds.left || item.right > bounds.right) {
      nav.scrollLeft += item.left - bounds.left - (bounds.width - item.width) / 2;
    }
  }, [selected]);
  const [effect, en, cn, kind] = effects[index];
  const { copied, copy } = useClipboard();
  const title = zh ? cn : en;
  const adjustable = ["image-ripple", "ink-bloom", "dust-delete", "magnetic-dots", "dot-swarm", "dot-globe", "halftone-globe"].includes(effect);
  const usage = `import { VisualEffect } from "@/components/ui/visual-effect"

export function Demo() {
  return <VisualEffect effect="${effect}" speed={${speed}}${adjustable ? " intensity={" + intensity + "}" : ""}${kind === "Type" ? " text={" + JSON.stringify(text) + "}" : ""} />
}`;

  return (
    <main className="@container mx-auto w-full max-w-6xl py-5 md:px-7 md:py-10">
      <h1 className="mb-6 font-runde text-3xl font-semibold tracking-tight">{m.common.nav.effects} <sup className="text-sm text-muted-foreground">{effects.length}</sup></h1>
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] items-start gap-6 @[48rem]:grid-cols-[14rem_minmax(0,1fr)]">
        <nav ref={list} aria-label={m.common.nav.effects} className="flex min-w-0 gap-1 overflow-x-auto pb-2 @[48rem]:flex-col">
          {effects.map(([key, name, nameZh], i) => (
            <Link key={key} href={href(effectPages[i].path)} scroll={false} prefetch={false}
              aria-current={i === index ? "page" : undefined}
              className="flex shrink-0 cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium hover:bg-muted aria-[current=page]:bg-foreground aria-[current=page]:text-background">
              <span className="font-mono text-[11px] opacity-60">{String(i + 1).padStart(2, "0")}</span>
              {zh ? nameZh : name}
            </Link>
          ))}
        </nav>
        <section className="min-w-0 space-y-5">
          <VisualEffect key={effect + revision} effect={effect} speed={speed} intensity={intensity} text={text}
            aria-label={title + (zh ? "，点击互动" : ", click to interact")} />
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {kind === "3D" || kind === "Pointer"
                  ? zh ? "移动指针或点击画布，观察点阵变化。" : "Move your pointer or tap the canvas to interact."
                  : zh ? "点击画布或按回车键触发效果。" : "Tap the canvas or press Enter to trigger the effect."}
              </p>
            </div>
            <button type="button" className="rounded-full bg-muted p-3" aria-label={zh ? "重置" : "Reset"} onClick={() => {
              setSpeed(1); setIntensity(1); setText("ONE UI"); setRevision((v) => v + 1);
            }}><RotateCw className="size-4" /></button>
          </div>
          <div className="flex flex-wrap gap-4 rounded-2xl border p-4 text-xs">
            <label className="flex min-w-44 flex-1 items-center gap-3">{zh ? "速度" : "Speed"}
              <input className="min-w-0 flex-1 accent-orange-500" type="range" min="0.25" max="2" step="0.05"
                value={speed} onChange={(e) => setSpeed(e.target.valueAsNumber)} />
              <output className="font-mono">{speed.toFixed(2)}×</output>
            </label>
            {adjustable && <label className="flex min-w-44 flex-1 items-center gap-3">{zh ? "强度" : "Intensity"}
              <input className="min-w-0 flex-1 accent-orange-500" type="range" min="0.1" max="2" step="0.05"
                value={intensity} onChange={(e) => setIntensity(e.target.valueAsNumber)} />
              <output className="font-mono">{intensity.toFixed(2)}</output>
            </label>}
            {kind === "Type" && <input value={text} maxLength={9} onChange={(e) => setText(e.target.value)} aria-label={zh ? "显示文字" : "Text"} className="min-w-0 flex-1 rounded-lg bg-muted px-3 py-2" />}
          </div>
          <div className="flex items-center justify-between gap-3">
            <code className="truncate text-xs text-muted-foreground">visual-effect / {effect}</code>
            <button type="button" onClick={() => void copy(usage)} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-xs font-medium text-background">
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}{copied ? m.common.copied : zh ? "复制示例" : "Copy example"}
            </button>
          </div>
          <InstallCommand item={{ registry: "visual-effect" }} />
        </section>
      </div>
    </main>
  );
}
