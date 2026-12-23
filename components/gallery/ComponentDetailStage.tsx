"use client";

import { useRef, useState, type ReactNode } from "react";
import { Play, RotateCcw, Square } from "lucide-react";
import { CatalogStage } from "@/components/catalog/CatalogStage";
import CatalogCodeAccordion from "@/components/catalog/CatalogCodeAccordion";
import { SyntheticCursorOverlay } from "@/components/catalog/DemoPlayer";
import DescriptionContent from "@/components/Description/DescriptionContent";
import LiveComponentPreview from "@/components/demos/LiveComponentPreview";
import SoundPills, { soundsForCategory } from "@/components/sounds/SoundPills";
import { useI18n } from "@/components/i18n/I18nProvider";
import { componentSlug, type ComponentItem } from "@/lib/components";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

const TOOL_BTN =
  "grid size-9 cursor-pointer place-items-center rounded-full border border-black/[0.07] bg-white/88 text-foreground shadow-xs backdrop-blur-xl transition-transform hover:scale-95 active:scale-90 dark:border-white/[0.1] dark:bg-[#1e1e21]/90";

type ComponentDetailStageProps = {
  item: ComponentItem;
  preview?: ReactNode;
};

export default function ComponentDetailStage({
  item,
  preview,
}: ComponentDetailStageProps) {
  const { lang, m, href } = useI18n();
  const zh = lang === "zh";
  const slug = componentSlug(item.href);
  const [revision, setRevision] = useState(0);
  const [playing, setPlaying] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const categoryLabel = m.common.categories[item.category];

  return (
    <CatalogStage
      backHref={href("/components")}
      backLabel={zh ? "返回组件总览" : "All components"}
      transitionKey={`component:${slug}`}
      registry={item.registry}
      panelCategory={categoryLabel}
      panelTitle={item.name}
      panelSize="wide"
      showPanelHeader={false}
      stageClassName="p-0"
      stageContent={
        <div
          ref={stageRef}
          key={`${slug}-${revision}`}
          className="sfx-view-in no-scrollbar relative flex size-full items-center justify-center overflow-auto px-6 pb-14 pt-16 md:px-12"
        >
          <div className="flex w-full items-center justify-center">
            {preview ?? <LiveComponentPreview slug={slug} />}
          </div>
          <SyntheticCursorOverlay
            containerRef={stageRef}
            playing={playing}
            seed={slug}
            onStop={() => setPlaying(false)}
          />
        </div>
      }
      codeContent={
        item.registry || item.usage ? (
          <CatalogCodeAccordion
            key={item.registry ?? slug}
            registry={item.registry}
            usage={item.usage}
            howItWorks={item.interaction ?? item.description}
            defaultSection={item.registry ? "install" : "usage"}
          />
        ) : undefined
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
              playing && "border-transparent bg-foreground text-background dark:bg-foreground",
            )}
          >
            {playing ? (
              <Square className="size-3 fill-current" />
            ) : (
              <Play className="size-3.5 translate-x-[0.5px] fill-current" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              playSound("reset", { volume: 0.65 });
              setPlaying(false);
              setRevision((value) => value + 1);
            }}
            aria-label={zh ? "重置预览" : "Reset preview"}
            title={zh ? "重置预览" : "Reset preview"}
            className={TOOL_BTN}
          >
            <RotateCcw className="size-4" />
          </button>
        </>
      }
      panelContent={
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-runde text-xl font-semibold tracking-tight text-foreground">
                {item.name}
              </h2>
              <span className="text-xs text-muted-foreground">
                {categoryLabel}
              </span>
            </div>
            {item.description && (
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            )}
            <SoundPills sounds={soundsForCategory(item.category)} />
          </div>

          <div className="border-t border-foreground/8 pt-8">
            <DescriptionContent item={item} showSourceHint={false} />
          </div>
        </div>
      }
    />
  );
}
