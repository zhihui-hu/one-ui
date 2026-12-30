"use client";

import { useMemo, useState } from "react";
import CategoryNav from "@/components/catalog/CategoryNav";
import { CatalogPageTransition } from "@/components/catalog/CatalogStage";
import { AutoScalePreview } from "@/components/catalog/DemoPlayer";
import PreviewCard from "@/components/catalog/PreviewCard";
import { PreviewBoundary } from "@/components/gallery/PreviewFallback";
import { useI18n } from "@/components/i18n/I18nProvider";
import { BLOCKS, type BlockId } from "@/lib/blocks";
import { BLOCK_CATEGORIES } from "@/lib/catalog-modules";
import { cn } from "@/lib/utils";
import { previews } from "./previews";

// hiding an activity runs effect cleanups, including recorder and in-flight request teardown
const pausablePreviews = new Set<BlockId>([
  "appearance-01",
  "collab-toolbar-01",
  "gravity-letters-01",
]);

export default function BlocksOverview({
  initialCategory,
}: {
  initialCategory?: string;
}) {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const [playingId, setPlayingId] = useState<string | null>(null);

  const filteredBlocks = useMemo(() => {
    if (!initialCategory) return BLOCKS;
    return BLOCKS.filter((block) => block.category === initialCategory);
  }, [initialCategory]);

  return (
    <CatalogPageTransition
      pageKey={`blocks-${initialCategory ?? "all"}`}
      className="@container mx-auto w-full max-w-6xl px-3 py-4 md:px-6 md:py-5"
    >
      <h1 className="sr-only">{zh ? "代码块" : "Blocks"}</h1>

      <CategoryNav
        label={zh ? "代码块分类" : "Block categories"}
        categories={BLOCK_CATEGORIES.map(({ slug, label }) => ({ id: slug, label: label[lang] }))}
        selected={initialCategory}
        basePath="/blocks"
      />

      <div className="columns-1 gap-4 @[38rem]:columns-2 @[64rem]:columns-3">
        {filteredBlocks.map((block) => {
          const Preview = previews[block.id];
          return (
            <PreviewCard
              key={block.id}
              variant="block"
              pauseOffscreen={pausablePreviews.has(block.id)}
              id={block.id}
              title={block.title[lang]}
              path={block.href}
              playing={playingId === block.id}
              onPlayingChange={(playing) => setPlayingId(playing ? block.id : null)}
            >
              <AutoScalePreview padding={20} minScale={0.32}>
                <div
                  className={cn(
                    "@container flex min-w-[320px] max-w-[680px] items-center justify-center p-2",
                    block.category === "errors" ? "w-[480px]" : "w-max",
                  )}
                >
                  <PreviewBoundary
                    fallback={
                      <div className="flex size-full items-center justify-center text-xs text-muted-foreground">
                        {zh ? "暂时无法预览" : "Preview unavailable"}
                      </div>
                    }
                  >
                    <Preview isZh={zh} />
                  </PreviewBoundary>
                </div>
              </AutoScalePreview>
            </PreviewCard>
          );
        })}
      </div>

      {!filteredBlocks.length && (
        <p
          role="status"
          className="py-12 text-center text-sm text-muted-foreground"
        >
          {zh ? "没有匹配的代码块" : "No matching blocks."}
        </p>
      )}
    </CatalogPageTransition>
  );
}
