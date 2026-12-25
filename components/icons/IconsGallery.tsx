"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Search, X } from "lucide-react";
import { CatalogPageTransition } from "@/components/catalog/CatalogStage";
import {
  TransitionLink,
  useRouteTransition,
} from "@/components/catalog/RouteTransition";
import { useI18n } from "@/components/i18n/I18nProvider";
import {
  ICON_CATEGORIES,
  TOTAL_UNIFIED_ICONS,
  type IconCategorySlug,
} from "@/lib/catalog-modules";
import { playSound } from "@/lib/sounds";
import { useClipboard } from "@/lib/use-clipboard";
import { formatPackIconSnippet } from "./packs";
import { PackIconSvg } from "./PackIconSvg";
import {
  SCENARIO_LOAD_ORDER,
  expandSearchTerms,
  getCachedIconScenario,
  loadIconScenario,
  type UnifiedIconItem,
} from "./scenarios";

const PAGE_SIZE = 72;
const SKELETON_COUNT = 24;
const INITIAL_ALL_BATCH = 3;

export type GalleryScenario = "all" | IconCategorySlug;

export default function IconsGallery({
  initialCategory = "all",
}: {
  initialCategory?: GalleryScenario;
}) {
  const { lang, href } = useI18n();
  const isZh = lang === "zh";
  const { activeKey, isTransitioning } = useRouteTransition();

  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  const [retryNonce, setRetryNonce] = useState(0);
  // Tracks how many scenarios we've requested when in "all" mode
  const [allBatchCount, setAllBatchCount] = useState(INITIAL_ALL_BATCH);
  const [cacheVersion, setCacheVersion] = useState(0);
  const [failedScenario, setFailedScenario] = useState<string | null>(null);

  const filterKey = `${initialCategory}:${deferredQuery}`;
  const [pageState, setPageState] = useState({
    key: filterKey,
    count: PAGE_SIZE,
  });
  const visibleCount =
    pageState.key === filterKey ? pageState.count : PAGE_SIZE;

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const { copied, copy } = useClipboard(1400);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Determine which scenarios should be loaded right now
  const targetScenarios = useMemo<readonly IconCategorySlug[]>(() => {
    if (initialCategory !== "all") return [initialCategory];
    // When searching across "all", load every scenario so global search covers all 24,598 icons
    if (deferredQuery) return SCENARIO_LOAD_ORDER;
    return SCENARIO_LOAD_ORDER.slice(0, allBatchCount);
  }, [initialCategory, deferredQuery, allBatchCount]);

  useEffect(() => {
    const missing = targetScenarios.filter((s) => !getCachedIconScenario(s));
    if (missing.length === 0) return;

    let cancelled = false;
    Promise.all(
      missing.map((scenario) =>
        loadIconScenario(scenario).then(() => {
          if (!cancelled) {
            setFailedScenario((prev) => (prev === scenario ? null : prev));
            setCacheVersion((v) => v + 1);
          }
        }),
      ),
    ).catch(() => {
      if (!cancelled) {
        setFailedScenario(missing[0] ?? "all");
      }
    });

    return () => {
      cancelled = true;
    };
  }, [targetScenarios, retryNonce]);

  const allLoadedItems = useMemo<UnifiedIconItem[]>(() => {
    void cacheVersion;
    const merged: UnifiedIconItem[] = [];
    for (const scenario of targetScenarios) {
      const items = getCachedIconScenario(scenario);
      if (items) merged.push(...items);
    }
    return merged;
  }, [targetScenarios, cacheVersion]);

  const pendingScenarios = targetScenarios.filter(
    (s) => !getCachedIconScenario(s),
  );
  const isInitialLoading =
    allLoadedItems.length === 0 && pendingScenarios.length > 0 && !failedScenario;
  const isSearchingMore =
    Boolean(deferredQuery) && pendingScenarios.length > 0 && !failedScenario;

  const searchTerms = useMemo(
    () => expandSearchTerms(deferredQuery),
    [deferredQuery],
  );

  const filteredItems = useMemo(() => {
    if (searchTerms.length === 0) return allLoadedItems;
    const compactTerms = searchTerms.map((t) => t.replace(/[-\s]+/g, ""));
    return allLoadedItems.filter((item) => {
      const compactName = item.name.replace(/-/g, "");
      for (let i = 0; i < searchTerms.length; i++) {
        if (
          item.name.includes(searchTerms[i]) ||
          compactName.includes(compactTerms[i])
        ) {
          return true;
        }
      }
      return false;
    });
  }, [allLoadedItems, searchTerms]);

  const canLoadMoreScenarios =
    initialCategory === "all" &&
    !deferredQuery &&
    allBatchCount < SCENARIO_LOAD_ORDER.length;

  const totalCount = filteredItems.length;
  const hasMore = visibleCount < totalCount || canLoadMoreScenarios;

  useEffect(() => {
    if (!hasMore || isInitialLoading) return;
    const node = sentinelRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        setPageState((prev) => {
          const current = prev.key === filterKey ? prev.count : PAGE_SIZE;
          const next = current + PAGE_SIZE;
          if (
            canLoadMoreScenarios &&
            next + PAGE_SIZE * 2 >= filteredItems.length
          ) {
            setAllBatchCount((b) =>
              Math.min(b + 2, SCENARIO_LOAD_ORDER.length),
            );
          }
          return {
            key: filterKey,
            count: next,
          };
        });
      },
      { rootMargin: "400px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [
    hasMore,
    isInitialLoading,
    filterKey,
    canLoadMoreScenarios,
    filteredItems.length,
  ]);

  const visibleItems = useMemo(
    () => filteredItems.slice(0, visibleCount),
    [filteredItems, visibleCount],
  );

  const quickCopy = async (event: React.MouseEvent, item: UnifiedIconItem) => {
    event.preventDefault();
    event.stopPropagation();
    const snippet = formatPackIconSnippet(
      item.pack,
      item.name,
      item.body,
      item.width,
      item.height,
      "jsx",
      20,
      2,
    );
    if (await copy(snippet)) {
      playSound("copy", { volume: 0.5 });
      setCopiedKey(`${item.pack}:${item.name}`);
    }
  };

  const currentScenarioMeta = ICON_CATEGORIES.find(
    (item) => item.slug === initialCategory,
  );

  const pageTitle = currentScenarioMeta
    ? isZh
      ? currentScenarioMeta.label.zh
      : currentScenarioMeta.label.en
    : isZh
      ? "全部图标"
      : "All Icons";

  const expectedTotal =
    deferredQuery
      ? totalCount
      : currentScenarioMeta
        ? currentScenarioMeta.count
        : TOTAL_UNIFIED_ICONS;

  const searchPlaceholder = currentScenarioMeta
    ? isZh
      ? `在「${currentScenarioMeta.label.zh}」中搜索 ${currentScenarioMeta.count.toLocaleString()} 个图标...`
      : `Search ${currentScenarioMeta.count.toLocaleString()} ${currentScenarioMeta.label.en} icons...`
    : isZh
      ? `搜索全部 ${TOTAL_UNIFIED_ICONS.toLocaleString()} 个图标（支持中英文）...`
      : `Search all ${TOTAL_UNIFIED_ICONS.toLocaleString()} icons...`;

  return (
    <CatalogPageTransition
      pageKey={`icons-${initialCategory}`}
      className="@container mx-auto w-full max-w-6xl px-3 py-4 md:px-6 md:py-5"
    >
      {/* Unified Header & Search Toolbar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <h1 className="truncate text-lg font-semibold tracking-tight text-foreground">
            {pageTitle}
          </h1>
          <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
            {isInitialLoading
              ? expectedTotal.toLocaleString()
              : isSearchingMore
                ? `${totalCount.toLocaleString()}+`
                : `${Math.min(visibleCount, totalCount).toLocaleString()} / ${expectedTotal.toLocaleString()}`}
          </span>
        </div>

        <div className="relative w-full sm:w-72 md:w-88">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={isZh ? "搜索图标" : "Search icons"}
            className="h-9.5 w-full rounded-full bg-foreground/[0.05] pl-9.5 pr-8 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/75 focus:bg-foreground/[0.07] focus:ring-2 focus:ring-ring/40 dark:bg-white/[0.07] dark:focus:bg-white/[0.1]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={isZh ? "清空搜索" : "Clear search"}
              className="absolute right-2 top-1/2 grid size-6 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-muted-foreground hover:bg-foreground/[0.08] hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Unified Icon Grid */}
      {isInitialLoading ? (
        <div
          aria-busy="true"
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
        >
          {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
            <div
              key={index}
              className="flex h-32 animate-pulse flex-col items-center justify-center gap-3 rounded-[24px] bg-[color-mix(in_srgb,var(--foreground)_4.5%,var(--background))] dark:bg-[color-mix(in_srgb,var(--foreground)_7%,var(--background))]"
            >
              <div className="size-7 rounded-lg bg-foreground/[0.08]" />
              <div className="h-2.5 w-16 rounded-full bg-foreground/[0.06]" />
            </div>
          ))}
        </div>
      ) : failedScenario && visibleItems.length === 0 ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-3 py-16 text-center text-sm text-muted-foreground"
        >
          <p>{isZh ? "图标加载失败，请重试。" : "Failed to load icons."}</p>
          <button
            type="button"
            onClick={() => {
              setFailedScenario(null);
              setRetryNonce((n) => n + 1);
            }}
            className="h-9 cursor-pointer rounded-full bg-foreground px-4 text-xs font-medium text-background"
          >
            {isZh ? "重新加载" : "Retry"}
          </button>
        </div>
      ) : visibleItems.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {visibleItems.map((item) => {
            const key = `${item.pack}:${item.name}`;
            const vtKey = `icon:${key}`;
            const returning = isTransitioning && activeKey === vtKey;
            const isCopied = copied && copiedKey === key;

            return (
              <TransitionLink
                key={key}
                href={href(`/icons/${item.pack}/${item.name}`)}
                prefetch={false}
                transitionKey={vtKey}
                onClick={() => playSound("softTap", { volume: 0.45 })}
                data-vt-card={vtKey}
                style={
                  returning ? { viewTransitionName: "vt-card" } : undefined
                }
                aria-label={isZh ? `打开 ${item.name} 详情` : `Open ${item.name}`}
                className="group relative flex h-32 cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-[24px] bg-[color-mix(in_srgb,var(--foreground)_4.5%,var(--background))] px-3 outline-none transition-transform duration-150 hover:scale-[0.985] active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-ring dark:bg-[color-mix(in_srgb,var(--foreground)_7%,var(--background))]"
              >
                <span
                  data-vt-hero={vtKey}
                  style={
                    returning ? { viewTransitionName: "vt-hero" } : undefined
                  }
                  className="flex size-11 items-center justify-center rounded-xl text-foreground"
                >
                  <PackIconSvg
                    body={item.body}
                    width={item.width}
                    height={item.height}
                    size={24}
                  />
                </span>

                <span className="max-w-full truncate font-mono text-[11px] font-medium text-muted-foreground group-hover:text-foreground">
                  {item.name}
                </span>

                <button
                  type="button"
                  onClick={(event) => void quickCopy(event, item)}
                  aria-label={
                    isZh ? `快速复制 ${item.name}` : `Quick copy ${item.name}`
                  }
                  className="absolute right-2.5 top-2.5 grid size-7 cursor-pointer place-items-center rounded-full bg-background/95 text-muted-foreground opacity-0 shadow-xs transition-all duration-150 hover:text-foreground group-hover:opacity-100 focus-visible:opacity-100"
                >
                  {isCopied ? (
                    <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </button>
              </TransitionLink>
            );
          })}
        </div>
      ) : (
        <p
          role="status"
          className="py-12 text-center text-sm text-muted-foreground"
        >
          {isSearchingMore
            ? isZh
              ? "正在加载更多图标..."
              : "Searching across all icons..."
            : isZh
              ? "没有找到匹配的图标。"
              : "No icons match your search."}
        </p>
      )}

      {!isInitialLoading && hasMore && (
        <div
          ref={sentinelRef}
          className="mt-8 flex flex-col items-center justify-center gap-2 pb-4"
        >
          <button
            type="button"
            onClick={() => {
              if (
                canLoadMoreScenarios &&
                visibleCount + PAGE_SIZE * 2 >= filteredItems.length
              ) {
                setAllBatchCount((b) =>
                  Math.min(b + 2, SCENARIO_LOAD_ORDER.length),
                );
              }
              setPageState({
                key: filterKey,
                count: visibleCount + PAGE_SIZE,
              });
            }}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full bg-foreground/[0.06] px-5 text-xs font-medium text-foreground/85 transition-all hover:bg-foreground/[0.1] active:scale-[0.97] dark:bg-white/[0.08] dark:hover:bg-white/[0.12]"
          >
            {isZh
              ? `加载更多（剩余 ${Math.max(0, expectedTotal - visibleCount).toLocaleString()} 个）`
              : `Load more (${Math.max(0, expectedTotal - visibleCount).toLocaleString()} remaining)`}
          </button>
        </div>
      )}
    </CatalogPageTransition>
  );
}
