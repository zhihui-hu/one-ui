"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Monitor, RotateCcw, Smartphone } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import type { Block } from "@/lib/blocks";
import { BLOCK_CATEGORIES, BLOCK_NAV_ITEMS, type BlockNavItem } from "@/lib/catalog-modules";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";
import { previews } from "./previews";

const control =
  "inline-flex size-7.5 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted-foreground hover:bg-black/[0.06] hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring dark:hover:bg-white/[0.1] motion-safe:transition-colors";

const floatingChrome =
  "pointer-events-auto rounded-2xl border border-black/[0.07] bg-white/92 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08),inset_0_0.5px_0_rgba(255,255,255,0.85)] backdrop-blur-xl dark:border-white/[0.1] dark:bg-[#1e1e21]/92 dark:shadow-[0_6px_20px_-4px_rgba(0,0,0,0.55),inset_0_0.5px_0_rgba(255,255,255,0.08)]";

function BlockStep({ item, previous = false }: { item?: BlockNavItem; previous?: boolean }) {
  const { lang, href } = useI18n();
  const label = previous
    ? lang === "zh" ? "上一个" : "Previous"
    : lang === "zh" ? "下一个" : "Next";
  const Icon = previous ? ChevronLeft : ChevronRight;
  if (!item) {
    return (
      <span aria-hidden className={cn(control, "pointer-events-none opacity-30")}>
        <Icon className="size-4" />
      </span>
    );
  }
  const title = `${label} · ${item.label[lang]}`;
  return (
    <Link
      href={href(item.href)}
      rel={previous ? "prev" : "next"}
      title={title}
      aria-label={title}
      onClick={() => playSound("tap", { volume: 0.55 })}
      className={control}
    >
      <Icon aria-hidden className="size-4" />
    </Link>
  );
}

export default function BlocksGallery({ block }: { block: Block }) {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const reduced = useReducedMotion() ?? false;
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [revision, setRevision] = useState(0);
  const Preview = previews[block.id];
  const index = BLOCK_NAV_ITEMS.findIndex((item) => item.id === block.id);
  const group = BLOCK_CATEGORIES.find((entry) => entry.slug === block.category);
  const reset = zh ? "重置示例" : "Reset demo";
  const stepText = `${String(index + 1).padStart(2, "0")} / ${String(BLOCK_NAV_ITEMS.length).padStart(2, "0")}`;

  return (
    <main
      id={block.id}
      aria-label={block.title[lang]}
      className="@container/block group/stage relative flex min-h-[calc(100svh-5rem)] w-full min-w-0 flex-col md:h-full md:min-h-0"
    >
      <h1 className="sr-only max-md:hidden">{block.title[lang]}</h1>

      <header
        data-chrome
        className="pointer-events-none z-20 hidden shrink-0 items-center md:absolute md:top-0 md:left-0 md:flex md:max-w-[calc(100%-240px)] md:-translate-y-1.5 md:opacity-0 md:transition-all md:duration-200 md:ease-out md:group-hover/stage:translate-y-0 md:group-hover/stage:opacity-100 md:group-focus-within/stage:translate-y-0 md:group-focus-within/stage:opacity-100"
      >
        <div className={cn(floatingChrome, "inline-flex h-10 min-w-0 items-center px-3.5")}>
          {group ? (
            <div className="flex min-w-0 flex-col justify-center gap-0.5">
              <span className="truncate text-[12.5px] leading-tight font-semibold tracking-tight text-foreground">
                {block.title[lang]}
              </span>
              <div className="flex min-w-0 items-center gap-1.5 text-[10.5px] leading-tight text-muted-foreground">
                <span className="truncate font-medium">{group.label[lang]}</span>
                <span aria-hidden className="hidden shrink-0 opacity-45 @xl/block:inline">
                  ·
                </span>
                <span className="hidden shrink-0 font-mono text-muted-foreground/75 @xl/block:inline">
                  {block.id}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex min-w-0 items-baseline gap-2">
              <span className="truncate text-[13px] leading-tight font-semibold tracking-tight text-foreground">
                {block.title[lang]}
              </span>
              <span className="hidden shrink-0 font-mono text-[11px] leading-tight text-muted-foreground/75 @xl/block:inline">
                {block.id}
              </span>
            </div>
          )}
        </div>
      </header>

      <div className="no-scrollbar flex min-w-0 flex-1 flex-col py-4 md:min-h-0 md:overflow-auto md:overscroll-contain md:px-2 md:py-12 @3xl/block:px-4">
        <div
          className={cn(
            "@container mx-auto my-auto w-full min-w-0 shrink-0 empty:min-h-80 motion-safe:transition-[max-width] motion-safe:duration-300",
            device === "mobile" ? "max-w-[392px]" : "max-w-5xl",
          )}
        >
          <motion.div
            key={`${block.id}-${revision}`}
            initial={reduced ? false : { opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={
              reduced
                ? { duration: 0 }
                : { type: "spring", stiffness: 320, damping: 28, mass: 0.9 }
            }
          >
            <Preview isZh={zh} />
          </motion.div>
        </div>
      </div>

      <nav
        data-chrome
        aria-label={zh ? "代码块预览工具" : "Block preview controls"}
        className="pointer-events-none z-20 flex h-10 shrink-0 items-center justify-center md:absolute md:inset-x-0 md:bottom-0 md:translate-y-1.5 md:opacity-0 md:transition-all md:duration-200 md:ease-out md:group-hover/stage:translate-y-0 md:group-hover/stage:opacity-100 md:group-focus-within/stage:translate-y-0 md:group-focus-within/stage:opacity-100"
      >
        <div className={cn(floatingChrome, "flex h-10 items-center gap-0.5 p-1")}>
          <BlockStep item={BLOCK_NAV_ITEMS[index - 1]} previous />
          <span className="px-1.5 font-mono text-[11px] font-medium tabular-nums text-muted-foreground">
            {stepText}
          </span>
          <BlockStep item={BLOCK_NAV_ITEMS[index + 1]} />
          <div className="hidden items-center @lg/block:flex">
            <span aria-hidden className="mx-1 h-4 w-px bg-foreground/12" />
            <GlassTabs<"desktop" | "mobile">
              aria-label={zh ? "预览宽度" : "Preview width"}
              size="sm"
              value={device}
              onValueChange={setDevice}
              options={[
                { value: "desktop", label: null, icon: <Monitor />, "aria-label": zh ? "桌面端" : "Desktop" },
                { value: "mobile", label: null, icon: <Smartphone />, "aria-label": zh ? "移动端" : "Mobile" },
              ]}
              className="rounded-xl p-0.5 [&>button]:h-6.5 [&>button]:w-7.5 [&>button]:rounded-[10px] [&>button]:px-0 [&_[data-glass-highlight]]:rounded-[10px]"
            />
          </div>
          <span aria-hidden className="mx-1 h-4 w-px bg-foreground/12" />
          <button
            type="button"
            title={reset}
            aria-label={reset}
            className={cn(control, "motion-safe:active:-rotate-45 motion-safe:transition-transform")}
            onClick={() => {
              playSound("reset", { volume: 0.65 });
              setRevision((value) => value + 1);
            }}
          >
            <RotateCcw aria-hidden className="size-4" />
          </button>
        </div>
      </nav>
    </main>
  );
}
