"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Maximize2, Sparkles, Square, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { AiStatus } from "@/components/ui/ai-status";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { Button } from "@/components/ui/button";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import { GridReveal, type GridRevealVariant } from "@/components/ui/grid-reveal";
import { Textarea } from "@/components/ui/textarea";
import { playSound } from "@/lib/sounds";

const SPRING = { type: "spring", stiffness: 320, damping: 28, mass: 0.9 } as const;

const palettes = [
  ["#1e293b", "#3b82f6", "#dbeafe", "#1d4ed8", "#1e3a8a", "#0f172a"],
  ["#064e3b", "#10b981", "#d1fae5", "#047857", "#065f46", "#022c22"],
  ["#27272a", "#71717a", "#f4f4f5", "#52525b", "#3f3f46", "#18181b"],
];

type Scene = { seed: number; palette: number; wide: boolean };

function buildLandscapeSvg(scene: Scene) {
  const [sky, horizon, sun, ...layers] = palettes[scene.palette];
  const width = scene.wide ? 640 : 400;
  const phase = scene.seed % 101;
  const gradId = `sky-${scene.seed}-${scene.palette}`;
  const paths = layers
    .map((color, i) => {
      const ridge = Array.from({ length: 81 }, (_, n) => {
        const x = (n * width) / 80;
        const y =
          202 +
          i * 59 +
          30 * Math.sin(x / (65 + 12 * i) + phase * (i + 1)) +
          9 * Math.cos(x / 21 + phase + 3 * i) +
          4 * Math.sin(x / 6);
        return `L${x} ${y.toFixed(2)}`;
      }).join(" ");
      return `<path d="M0 400 ${ridge} L${width} 400Z" fill="${color}" />`;
    })
    .join("");
  const cx = (width * (0.24 + (phase % 50) / 100)).toFixed(1);
  const cy = 105 + (phase % 50);
  const r = 47 + (phase % 24);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 400" width="${width}" height="400" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${gradId}" x2="0%" y2="100%"><stop stop-color="${sky}" /><stop offset="0.65" stop-color="${horizon}" /><stop offset="1" stop-color="${sun}" /></linearGradient></defs><rect width="${width}" height="400" fill="url(#${gradId})" /><circle cx="${cx}" cy="${cy}" r="${r}" fill="${sun}" />${paths}</svg>`;
}

function toDataUrl(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export default function ImageGeneration({ isZh = false }: { isZh?: boolean }) {
  const [prompt, setPrompt] = useState(isZh ? "山谷里的静谧远山与晨光" : "Quiet mountain ridges at dawn");
  const [palette, setPalette] = useState(0);
  const [wide, setWide] = useState(true);
  const [revealVariant, setRevealVariant] = useState<GridRevealVariant>("grid");
  const [history, setHistory] = useState<Scene[]>([{ seed: 31, palette: 0, wide: true }]);
  const [active, setActive] = useState(0);
  const [pending, setPending] = useState<Scene>();
  const [progress, setProgress] = useState(100);
  const modal = useRef<HTMLDialogElement>(null);
  const reduced = useReducedMotion() ?? false;
  const scene = pending ?? history[active];
  const names = isZh ? ["晴空", "松林", "素描"] : ["Cobalt", "Pine", "Mono"];

  const activeSvg = useMemo(() => buildLandscapeSvg(scene), [scene]);
  const activeUrl = useMemo(() => toDataUrl(activeSvg), [activeSvg]);

  useEffect(() => {
    if (!pending) return;
    const start = performance.now();
    const duration = 1400;
    const meter = window.setInterval(() => {
      setProgress(Math.min(96, Math.round(((performance.now() - start) / duration) * 100)));
    }, 60);
    const timer = window.setTimeout(() => {
      clearInterval(meter);
      setProgress(100);
      setHistory((items) => [pending, ...items].slice(0, 4));
      setActive(0);
      setPending(undefined);
      playSound("answerReady", { volume: 0.55 });
    }, duration);
    return () => {
      clearTimeout(timer);
      clearInterval(meter);
    };
  }, [pending]);

  function generate() {
    if (pending) {
      playSound("close", { volume: 0.5 });
      setPending(undefined);
      setProgress(100);
      return;
    }
    playSound("send", { volume: 0.6 });
    setProgress(0);
    const seed = Array.from(prompt.trim()).reduce(
      (value, ch) => (value * 31 + ch.charCodeAt(0)) >>> 0,
      history[0].seed + 1,
    );
    setPending({ seed, wide, palette });
  }

  function save() {
    const link = document.createElement("a");
    link.download = `landscape-${scene.seed}.svg`;
    link.href = activeUrl;
    link.click();
    playSound("downloadComplete", { volume: 0.5 });
  }

  return (
    <motion.section
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : SPRING}
      className="@container mx-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-border/70 bg-background text-sm text-foreground shadow-xs"
    >
      <div className="grid divide-y divide-border/60 @[42rem]:grid-cols-[1.25fr_1fr] @[42rem]:divide-x @[42rem]:divide-y-0">
        <div className="flex min-w-0 flex-col justify-between gap-3 bg-muted/20 p-4">
          <div className="relative mx-auto w-full overflow-hidden rounded-xl">
            <GridReveal
              key={`${scene.seed}-${scene.palette}-${scene.wide}-${revealVariant}`}
              src={activeUrl}
              alt={prompt}
              aspect={scene.wide ? 8 / 5 : 1}
              variant={revealVariant}
              progress={pending ? progress / 100 : 1}
              caption={pending ? (isZh ? "正在渲染网格…" : "Rendering grid…") : undefined}
              className={scene.wide ? "w-full" : "mx-auto max-w-72"}
            />
            {!pending && (
              <button
                type="button"
                aria-label={isZh ? "放大预览" : "Zoom in"}
                onClick={() => {
                  playSound("pop", { volume: 0.55 });
                  modal.current?.showModal();
                }}
                className="absolute right-2.5 bottom-2.5 inline-flex size-8 cursor-pointer items-center justify-center rounded-lg bg-foreground/65 text-background backdrop-blur-md hover:bg-foreground/80 motion-safe:transition-colors"
              >
                <Maximize2 className="size-4" />
              </button>
            )}
            {pending && (
              <span className="absolute top-2.5 right-2.5 rounded-full bg-foreground/70 px-2.5 py-0.5 font-mono text-[11px] text-background tabular-nums backdrop-blur-md">
                <AnimatedCounter value={progress} suffix="%" />
              </span>
            )}
          </div>

          <dialog
            ref={modal}
            aria-label={isZh ? "山景预览" : "Landscape preview"}
            className="fixed inset-0 m-auto max-h-[90dvh] w-[min(92vw,68rem)] max-w-none overflow-hidden rounded-2xl bg-transparent backdrop:bg-black/75"
            onClick={(event) => {
              if (event.target === event.currentTarget) event.currentTarget.close();
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeUrl}
              alt={prompt}
              className={`mx-auto w-full rounded-2xl ${scene.wide ? "aspect-[8/5] max-w-[144dvh]" : "aspect-square max-w-[90dvh]"}`}
            />
            <button
              type="button"
              aria-label={isZh ? "关闭预览" : "Close preview"}
              onClick={() => modal.current?.close()}
              className="absolute top-3 right-3 cursor-pointer rounded-full bg-black/50 p-2 text-white backdrop-blur-md"
            >
              <X className="size-5" />
            </button>
          </dialog>

          <div className="flex flex-wrap items-center gap-2">
            {history.map((item, i) => (
              <button
                type="button"
                key={`${item.seed}-${i}`}
                aria-label={(isZh ? "版本 " : "Version ") + (history.length - i)}
                disabled={!!pending}
                aria-pressed={i === active}
                onClick={() => {
                  playSound("softTap", { volume: 0.5 });
                  setActive(i);
                  setPalette(item.palette);
                  setWide(item.wide);
                }}
                className="size-9 cursor-pointer overflow-hidden rounded-lg border border-border aria-pressed:ring-2 aria-pressed:ring-primary aria-pressed:ring-offset-1 motion-safe:transition-transform motion-safe:active:scale-95"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={toDataUrl(buildLandscapeSvg(item))} alt="" className="size-full object-cover" />
              </button>
            ))}
            <Button type="button" size="sm" variant="outline" disabled={!!pending} onClick={save} className="ml-auto">
              <Download /> SVG
            </Button>
          </div>
        </div>

        <form
          className="flex min-w-0 flex-col gap-3.5 p-4"
          onSubmit={(e) => {
            e.preventDefault();
            generate();
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold tracking-tight">{isZh ? "图像生成" : "Image studio"}</h3>
            <AiStatus
              state={pending ? "writing" : "done"}
              label={pending ? (isZh ? "渲染中" : "Rendering") : (isZh ? "就绪" : "Ready")}
              timer={false}
            />
          </div>

          <Textarea
            aria-label={isZh ? "画面描述" : "Prompt"}
            className="min-h-20 resize-none text-sm"
            value={prompt}
            maxLength={200}
            disabled={!!pending}
            onChange={(e) => setPrompt(e.target.value)}
          />

          <div className="space-y-1.5">
            <span className="text-xs text-muted-foreground">{isZh ? "色调" : "Palette"}</span>
            <div className="flex flex-wrap gap-1.5">
              {names.map((name, i) => (
                <button
                  key={name}
                  type="button"
                  disabled={!!pending}
                  aria-pressed={palette === i}
                  onClick={() => {
                    playSound("softTap", { volume: 0.45 });
                    setPalette(i);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-muted/65 px-2.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground aria-pressed:bg-primary/12 aria-pressed:text-primary motion-safe:transition-colors"
                >
                  <span className="size-2.5 rounded-full" style={{ background: palettes[i][1] }} />
                  {name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <span className="text-xs text-muted-foreground">{isZh ? "比例" : "Aspect"}</span>
              <GlassTabs
                aria-label={isZh ? "画面比例" : "Aspect ratio"}
                size="sm"
                value={wide ? "wide" : "square"}
                onValueChange={(v) => setWide(v === "wide")}
                options={[
                  { value: "wide", label: "8:5" },
                  { value: "square", label: "1:1" },
                ]}
                className="w-full [&>button]:flex-1"
              />
            </div>
            <div className="space-y-1.5">
              <span className="text-xs text-muted-foreground">{isZh ? "显现" : "Reveal"}</span>
              <GlassTabs<GridRevealVariant>
                aria-label={isZh ? "显现效果" : "Reveal style"}
                size="sm"
                value={revealVariant}
                onValueChange={setRevealVariant}
                options={[
                  { value: "grid", label: isZh ? "网格" : "Grid" },
                  { value: "glass", label: isZh ? "玻璃" : "Glass" },
                ]}
                className="w-full [&>button]:flex-1"
              />
            </div>
          </div>

          <Button type="submit" disabled={!prompt.trim() && !pending} className="mt-auto w-full">
            {pending ? <Square className="size-3.5 fill-current" /> : <Sparkles className="size-4" />}
            {pending ? (isZh ? "取消生成" : "Cancel") : (isZh ? "生成新变体" : "Generate variation")}
          </Button>
        </form>
      </div>
    </motion.section>
  );
}
