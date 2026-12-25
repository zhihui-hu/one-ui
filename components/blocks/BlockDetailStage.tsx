"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Monitor,
  Play,
  RotateCcw,
  Smartphone,
  Square,
} from "lucide-react";
import { CatalogStage } from "@/components/catalog/CatalogStage";
import CatalogCodeAccordion from "@/components/catalog/CatalogCodeAccordion";
import { SyntheticCursorOverlay } from "@/components/catalog/DemoPlayer";
import { TransitionLink } from "@/components/catalog/RouteTransition";
import InstallCommand from "@/components/Description/InstallCommand";
import SoundPills, { soundsForCategory } from "@/components/sounds/SoundPills";
import {
  copySource,
  fetchSource,
  type SourceEntry,
} from "@/components/Description/fetchSource";
import { useI18n } from "@/components/i18n/I18nProvider";
import type { Block } from "@/lib/blocks";
import { BLOCK_CATEGORIES, BLOCK_NAV_ITEMS } from "@/lib/catalog-modules";
import { playSound } from "@/lib/sounds";
import { useClipboard } from "@/lib/use-clipboard";
import { cn } from "@/lib/utils";
import { previews } from "./previews";

const TOOL_BTN =
  "grid size-9 cursor-pointer place-items-center rounded-full border border-black/[0.07] bg-white/88 text-foreground shadow-xs backdrop-blur-xl transition-transform hover:scale-95 active:scale-90 dark:border-white/[0.1] dark:bg-[#1e1e21]/90";

export default function BlockDetailStage({ block }: { block: Block }) {
  const { lang, m, href } = useI18n();
  const zh = lang === "zh";
  const reduced = useReducedMotion() ?? false;
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [revision, setRevision] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [source, setSource] = useState<SourceEntry | null>(null);
  const [failed, setFailed] = useState(false);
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

  useEffect(() => {
    if (failed) return;
    const controller = new AbortController();
    fetchSource(block.id, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setSource(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [block.id, failed]);

  const dependencies = source
    ? [...source.registryDependencies, ...source.dependencies]
    : [];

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
          className="sfx-view-in no-scrollbar relative flex size-full items-center justify-center overflow-auto px-4 pb-16 pt-16 md:px-10"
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
              "@container mx-auto my-auto w-full min-w-0 transition-[max-width] duration-300",
              device === "mobile" ? "max-w-[392px]" : "max-w-5xl",
            )}
          >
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
          initialSource={source}
          howItWorks={block.description[lang]}
          defaultSection="install"
        />
      }
      stageFooter={
        <>
          <button
            type="button"
            aria-pressed={playing}
            onClick={() => {
              playSound(playing ? "close" : "pop", { volume: 0.5 });
              setPlaying((v) => !v);
            }}
            aria-label={
              playing
                ? zh
                  ? "停止演示"
                  : "Stop demonstration"
                : zh
                  ? "演示交互"
                  : "Show me how"
            }
            title={
              playing
                ? zh
                  ? "停止演示"
                  : "Stop demonstration"
                : zh
                  ? "演示交互"
                  : "Show me how"
            }
            className={cn(
              TOOL_BTN,
              playing &&
                "border-transparent bg-foreground text-background dark:bg-foreground",
            )}
          >
            {playing ? (
              <Square className="size-3 fill-current" />
            ) : (
              <Play className="size-3.5 translate-x-[0.5px] fill-current" />
            )}
          </button>
          {prevItem && (
            <TransitionLink
              href={href(prevItem.href)}
              aria-label={zh ? "上一个" : "Previous"}
              title={zh ? `上一个 · ${prevItem.label.zh}` : `Previous · ${prevItem.label.en}`}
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
              title={zh ? `下一个 · ${nextItem.label.zh}` : `Next · ${nextItem.label.en}`}
              onClick={() => playSound("tap", { volume: 0.5 })}
              className={TOOL_BTN}
            >
              <ChevronRight className="size-4" />
            </TransitionLink>
          )}
          <button
            type="button"
            onClick={() =>
              setDevice((d) => (d === "desktop" ? "mobile" : "desktop"))
            }
            aria-label={
              device === "desktop"
                ? zh
                  ? "切换到移动端视图"
                  : "Switch to mobile viewport"
                : zh
                  ? "切换到桌面端视图"
                  : "Switch to desktop viewport"
            }
            title={
              device === "desktop"
                ? zh
                  ? "移动端宽度"
                  : "Mobile width"
                : zh
                  ? "桌面端宽度"
                  : "Desktop width"
            }
            className={TOOL_BTN}
          >
            {device === "desktop" ? (
              <Smartphone className="size-4" />
            ) : (
              <Monitor className="size-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              playSound("reset", { volume: 0.65 });
              setRevision((value) => value + 1);
            }}
            aria-label={zh ? "重置示例" : "Reset demo"}
            title={zh ? "重置示例" : "Reset demo"}
            className={TOOL_BTN}
          >
            <RotateCcw className="size-4" />
          </button>
        </>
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
          disabled={!source}
          onClick={() => {
            if (source) {
              playSound("copy", { volume: 0.5 });
              void copy(copySource(source));
            }
          }}
          className="flex h-10 w-fit cursor-pointer items-center justify-center gap-2 rounded-full bg-foreground px-5 text-xs font-medium text-background transition-transform hover:scale-[0.985] active:scale-[0.96] disabled:cursor-wait disabled:opacity-50"
        >
          {copied ? (
            <Check className="size-3.5" />
          ) : (
            <Copy className="size-3.5" />
          )}
          {copied
            ? m.common.copied
            : zh
              ? "复制示例源码"
              : "Copy example source"}
        </button>
      }
    />
  );
}
