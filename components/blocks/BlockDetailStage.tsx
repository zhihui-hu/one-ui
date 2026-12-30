"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Grip,
  Layers,
  Monitor,
  RotateCcw,
  Smartphone,
  Square,
  Tablet,
} from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { CatalogStage, DemoControls, TOOL_BTN } from "@/components/catalog/CatalogStage";
import CatalogCodeAccordion from "@/components/catalog/CatalogCodeAccordion";
import { SyntheticCursorOverlay } from "@/components/catalog/DemoPlayer";
import { TransitionLink, useRouteTransition } from "@/components/catalog/RouteTransition";
import InstallCommand from "@/components/Description/InstallCommand";
import SoundPills, { soundsForCategory } from "@/components/sounds/SoundPills";
import {
  copySource,
  useRegistrySource,
} from "@/components/Description/fetchSource";
import { useI18n } from "@/components/i18n/I18nProvider";
import type { Block } from "@/lib/blocks";
import { BLOCK_CATEGORIES, BLOCK_NAV_ITEMS } from "@/lib/catalog-modules";
import { playSound } from "@/lib/sounds";
import { useClipboard } from "@/lib/use-clipboard";
import { cn } from "@/lib/utils";
import { previews } from "./previews";

type ViewportMode = "desktop" | "tablet" | "mobile";
type SurfaceMode = "clean" | "grid" | "elevated";

const SEGMENT_SHELL =
  "inline-flex h-9 items-center gap-0.5 rounded-full border border-black/[0.07] bg-white/88 p-0.5 shadow-xs backdrop-blur-xl dark:border-white/[0.1] dark:bg-[#1e1e21]/90";

export default function BlockDetailStage({ block }: { block: Block }) {
  const { lang, m, href } = useI18n();
  const zh = lang === "zh";
  const reduced = useReducedMotion() ?? false;
  const { navigate } = useRouteTransition();
  const [device, setDevice] = useState<ViewportMode>("desktop");
  const [surface, setSurface] = useState<SurfaceMode>("clean");
  const [revision, setRevision] = useState(0);
  const [playing, setPlaying] = useState(false);
  const sourceState = useRegistrySource(block.id);
  const { source, failed, retry } = sourceState;
  const stageRef = useRef<HTMLDivElement>(null);
  const { copied, copy } = useClipboard();

  const Preview = previews[block.id];
  const group = BLOCK_CATEGORIES.find((entry) => entry.slug === block.category);
  const groupLabel = group?.label[lang] ?? block.category;
  const item = {
    name: block.title[lang],
    href: block.href,
    registry: block.id,
    description: block.description[lang],
  };
  const index = BLOCK_NAV_ITEMS.findIndex((entry) => entry.id === block.id);
  const prevItem = BLOCK_NAV_ITEMS[index - 1];
  const nextItem = BLOCK_NAV_ITEMS[index + 1];

  const dependencies = source
    ? [...source.registryDependencies, ...source.dependencies]
    : [];

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const isEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable ||
        target?.getAttribute("role") === "slider";
      if (isEditable) return;

      if (event.key === "ArrowLeft" && prevItem) {
        event.preventDefault();
        playSound("tap", { volume: 0.5 });
        navigate(href(prevItem.href));
      } else if (event.key === "ArrowRight" && nextItem) {
        event.preventDefault();
        playSound("tap", { volume: 0.5 });
        navigate(href(nextItem.href));
      } else if (event.key === "r" && !event.shiftKey) {
        event.preventDefault();
        playSound("reset", { volume: 0.65 });
        setRevision((value) => value + 1);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [prevItem, nextItem, navigate, href]);

  const viewportOptions: {
    value: ViewportMode;
    icon: typeof Monitor;
    label: string;
    widthLabel: string;
  }[] = [
    {
      value: "desktop",
      icon: Monitor,
      label: zh ? "桌面端 (100%)" : "Desktop (100%)",
      widthLabel: "100%",
    },
    {
      value: "tablet",
      icon: Tablet,
      label: zh ? "平板端 (768px)" : "Tablet (768px)",
      widthLabel: "768px",
    },
    {
      value: "mobile",
      icon: Smartphone,
      label: zh ? "移动端 (392px)" : "Mobile (392px)",
      widthLabel: "392px",
    },
  ];

  const surfaceOptions: {
    value: SurfaceMode;
    icon: typeof Square;
    label: string;
  }[] = [
    { value: "clean", icon: Square, label: zh ? "纯净画布" : "Clean surface" },
    { value: "grid", icon: Grip, label: zh ? "点阵画布" : "Dot grid surface" },
    { value: "elevated", icon: Layers, label: zh ? "层次画布" : "Elevated surface" },
  ];

  const framed = device !== "desktop";

  return (
    <CatalogStage
      backHref={href(`/blocks/${block.category}`)}
      backLabel={zh ? "返回代码块总览" : "All blocks"}
      transitionKey={`block:${block.id}`}
      registry={block.id}
      panelCategory={`${groupLabel} · ${block.id}`}
      panelTitle={block.title[lang]}
      panelSize="wide"
      stageClassName="p-0"
      stageContent={
        <div
          ref={stageRef}
          className={cn(
            "sfx-view-in no-scrollbar relative flex size-full items-center justify-center overflow-auto px-4 pb-16 pt-16 transition-colors duration-200 md:px-10",
            surface === "grid" &&
              "bg-[radial-gradient(circle,color-mix(in_srgb,var(--foreground)_14%,transparent)_1px,transparent_1px)] [background-size:18px_18px]",
            surface === "elevated" &&
              "bg-gradient-to-b from-foreground/[0.03] via-background/80 to-foreground/[0.06]",
          )}
        >
          <motion.div
            key={`${block.id}-${revision}`}
            initial={reduced ? false : { opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={
              reduced
                ? { duration: 0 }
                : { type: "spring", stiffness: 320, damping: 28, mass: 0.85 }
            }
            className={cn(
              "@container mx-auto my-auto w-full min-w-0 transition-[max-width,padding,box-shadow,background-color] duration-300",
              device === "desktop" && "max-w-5xl",
              device === "tablet" && "max-w-[768px]",
              device === "mobile" && "max-w-[392px]",
              framed &&
                "rounded-[32px] border border-black/[0.09] bg-background/95 p-3 shadow-[0_12px_36px_-12px_rgba(0,0,0,0.14),0_0_0_1px_rgba(255,255,255,0.6)_inset] dark:border-white/[0.12] dark:bg-[#111113]/95 dark:shadow-[0_16px_44px_-12px_rgba(0,0,0,0.65),0_0_0_1px_rgba(255,255,255,0.06)_inset]",
            )}
          >
            {framed && (
              <div
                aria-hidden
                className="mb-2.5 flex items-center justify-between px-2.5 pt-0.5 text-[10px] font-medium text-muted-foreground"
              >
                <span className="font-mono tabular-nums">
                  {device === "tablet" ? "768px" : "392px"}
                </span>
                <span className="h-1 w-12 rounded-full bg-foreground/15" />
                <span className="uppercase tracking-wider">
                  {device === "tablet"
                    ? zh
                      ? "平板"
                      : "Tablet"
                    : zh
                      ? "移动"
                      : "Mobile"}
                </span>
              </div>
            )}
            <Preview isZh={zh} />
          </motion.div>
          <SyntheticCursorOverlay
            containerRef={stageRef}
            playing={playing}
            seed={block.id}
            onStop={() => setPlaying(false)}
          />
        </div>
      }
      codeContent={
        <CatalogCodeAccordion
          key={block.id}
          name={block.title[lang]}
          description={block.description[lang]}
          registry={block.id}
          sourceState={sourceState}
          howItWorks={block.description[lang]}
          defaultSection="install"
        />
      }
      stageFooter={
        <DemoControls
          playing={playing}
          onPlayingChange={setPlaying}
          onReset={() => setRevision((value) => value + 1)}
          resetLabel={zh ? "重置示例 (R)" : "Reset demo (R)"}
        >
          {prevItem && (
            <TransitionLink
              href={href(prevItem.href)}
              aria-label={zh ? "上一个" : "Previous"}
              title={
                zh
                  ? `上一个 · ${prevItem.label.zh} (←)`
                  : `Previous · ${prevItem.label.en} (←)`
              }
              onClick={() => playSound("tap", { volume: 0.5 })}
              className={TOOL_BTN}
            >
              <ChevronLeft className="size-4" />
            </TransitionLink>
          )}
          {nextItem && (
            <TransitionLink
              href={href(nextItem.href)}
              aria-label={zh ? "下一个" : "Next"}
              title={
                zh
                  ? `下一个 · ${nextItem.label.zh} (→)`
                  : `Next · ${nextItem.label.en} (→)`
              }
              onClick={() => playSound("tap", { volume: 0.5 })}
              className={TOOL_BTN}
            >
              <ChevronRight className="size-4" />
            </TransitionLink>
          )}

          <div
            role="group"
            aria-label={zh ? "视口宽度" : "Viewport preset"}
            className={SEGMENT_SHELL}
          >
            {viewportOptions.map((option) => {
              const Icon = option.icon;
              const active = device === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  aria-label={option.label}
                  title={option.label}
                  onClick={() => {
                    playSound("softTap", { volume: 0.4 });
                    setDevice(option.value);
                  }}
                  className={cn(
                    "grid size-8 cursor-pointer place-items-center rounded-full transition-colors",
                    active
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon className="size-3.5" />
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label={zh ? "画布表面" : "Canvas surface"}
            className={SEGMENT_SHELL}
          >
            {surfaceOptions.map((option) => {
              const Icon = option.icon;
              const active = surface === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  aria-label={option.label}
                  title={option.label}
                  onClick={() => {
                    playSound("softTap", { volume: 0.4 });
                    setSurface(option.value);
                  }}
                  className={cn(
                    "grid size-8 cursor-pointer place-items-center rounded-full transition-colors",
                    active
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon className="size-3.5" />
                </button>
              );
            })}
          </div>
        </DemoControls>
      }
      panelContent={
        <div className="space-y-6">
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {block.description[lang]}
          </p>

          <SoundPills sounds={soundsForCategory(block.category)} />

          <section className="space-y-2.5 border-t border-foreground/8 pt-5">
            <h3 className="text-xs font-semibold text-foreground">
              {m.docs.sections.installation}
            </h3>
            <InstallCommand item={item} />
          </section>

          {dependencies.length > 0 && (
            <section className="space-y-2.5 border-t border-foreground/8 pt-5">
              <h3 className="text-xs font-semibold text-foreground">
                {m.docs.sections.dependencies}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {dependencies.map((dep) => (
                  <span
                    key={dep}
                    className="inline-flex items-center rounded-full bg-background px-3 py-1 font-mono text-xs text-foreground/80 shadow-2xs"
                  >
                    {dep}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>
      }
      panelFooter={
        <button
          type="button"
          disabled={!source && !failed}
          aria-busy={!source && !failed}
          onClick={() => {
            if (failed) return retry();
            if (source) {
              playSound("copy", { volume: 0.5 });
              void copy(copySource(source));
            }
          }}
          className="flex h-10 w-fit cursor-pointer items-center justify-center gap-2 rounded-full bg-foreground px-5 text-xs font-medium text-background transition-transform hover:scale-[0.985] active:scale-[0.96] disabled:cursor-wait disabled:opacity-50"
        >
          {failed ? (
            <RotateCcw className="size-3.5" />
          ) : !source ? (
            <Spinner aria-hidden className="size-3.5" />
          ) : copied ? (
            <Check className="size-3.5" />
          ) : (
            <Copy className="size-3.5" />
          )}
          {failed
            ? zh ? "重新加载源码" : "Retry source"
            : copied
              ? m.common.copied
              : zh ? "复制示例源码" : "Copy example source"}
        </button>
      }
    />
  );
}
