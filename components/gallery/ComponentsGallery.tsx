"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import CategoryNav from "@/components/catalog/CategoryNav";
import { CatalogPageTransition } from "@/components/catalog/CatalogStage";
import PreviewCard from "@/components/catalog/PreviewCard";
import LiveComponentPreview from "@/components/demos/LiveComponentPreview";
import { useI18n } from "@/components/i18n/I18nProvider";
import {
  componentSlug,
  type ComponentCategory,
  type ComponentItem,
} from "@/lib/components";
import { format } from "@/lib/i18n/format";

type GalleryItem = Pick<ComponentItem, "href" | "name" | "category">;

type Section = {
  id: ComponentCategory;
  items: GalleryItem[];
};

const INITIAL_BATCH = 15;
const BATCH_STEP = 15;

export default function ComponentsGallery({
  sections,
  totalCount,
}: {
  sections: Section[];
  totalCount: number;
}) {
  const { lang, m } = useI18n();
  const zh = lang === "zh";
  const [selectedCategory, setSelectedCategory] = useState<
    ComponentCategory | "all"
  >("all");
  const [playingSlug, setPlayingSlug] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const allItems = useMemo(
    () => sections.flatMap((section) => section.items),
    [sections],
  );

  const filteredItems = useMemo(() => {
    if (selectedCategory === "all") return allItems;
    return allItems.filter((item) => item.category === selectedCategory);
  }, [allItems, selectedCategory]);

  const visibleItems = useMemo(
    () => filteredItems.slice(0, visibleCount),
    [filteredItems, visibleCount],
  );
  const hasMore = visibleCount < filteredItems.length;

  useEffect(() => {
    if (!hasMore) return;
    const node = loadMoreRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => setVisibleCount(filteredItems.length));
      return () => cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((count) =>
            Math.min(filteredItems.length, count + BATCH_STEP),
          );
        }
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, filteredItems.length, selectedCategory]);

  return (
    <CatalogPageTransition
      pageKey={`components-${selectedCategory}`}
      className="@container mx-auto w-full max-w-6xl px-3 py-4 md:px-6 md:py-5"
    >
      <h1 className="sr-only">
        {format(m.common.componentsCount, { count: totalCount })}
      </h1>

      <CategoryNav<ComponentCategory>
        label={zh ? "组件分类" : "Component categories"}
        categories={sections.map(({ id }) => ({ id, label: m.common.categories[id] }))}
        selected={selectedCategory === "all" ? undefined : selectedCategory}
        onSelect={(id) => {
          setSelectedCategory(id ?? "all");
          setVisibleCount(INITIAL_BATCH);
        }}
      />

      <div className="columns-1 gap-4 @[36rem]:columns-2 @[60rem]:columns-3">
        {visibleItems.map((item) => {
          const slug = componentSlug(item.href);
          return (
            <PreviewCard
              key={item.href}
              variant="component"
              id={slug}
              title={item.name}
              path={item.href}
              playing={playingSlug === slug}
              onPlayingChange={(playing) => setPlayingSlug(playing ? slug : null)}
            >
              <LiveComponentPreview slug={slug} compact />
            </PreviewCard>
          );
        })}
      </div>

      {hasMore && <div ref={loadMoreRef} aria-hidden="true" className="h-4 w-full" />}

      {!filteredItems.length && (
        <p
          role="status"
          className="py-12 text-center text-sm text-muted-foreground"
        >
          {zh ? "没有匹配的组件" : "No matching components."}
        </p>
      )}
    </CatalogPageTransition>
  );
}
