"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Search, X } from "lucide-react";
import Loading from "@/components/Loading";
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
  expandSearchTerms,
  getCachedIconBody,
  getCachedIconChunk,
  getCachedIconIndex,
  loadIconChunk,
  loadIconIndex,
  type IconIndexEntry,
} from "./scenarios";

const PAGE_SIZE = 72;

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
  const [, setIndexVersion] = useState(0);
  const [, setChunkVersion] = useState(0);
  const [failedLoad, setFailedLoad] = useState(false);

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

  const iconIndex = getCachedIconIndex();

  useEffect(() => {
    if (getCachedIconIndex()) return;

    let cancelled = false;
    loadIconIndex()
      .then(() => {
        if (!cancelled) {
          setFailedLoad(false);
          setIndexVersion((v) => v + 1);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFailedLoad(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [retryNonce]);

  const sourceItems = useMemo<readonly IconIndexEntry[]>(() => {
    if (!iconIndex) return [];
    if (initialCategory === "all") return iconIndex.all;
    return iconIndex.byScenario.get(initialCategory) ?? [];
  }, [iconIndex, initialCategory]);

  const isInitialLoading = !iconIndex && !failedLoad;

  const searchTerms = useMemo(
    () => expandSearchTerms(deferredQuery),
    [deferredQuery],
  );

  const filteredItems = useMemo<readonly IconIndexEntry[]>(() => {
    if (searchTerms.length === 0) return sourceItems;
    const compactTerms = searchTerms.map((t) => t.replace(/[-\s]+/g, ""));
    const results: IconIndexEntry[] = [];
    for (let i = 0; i < sourceItems.length; i++) {
      const item = sourceItems[i];
      for (let j = 0; j < searchTerms.length; j++) {
        if (
          item.name.includes(searchTerms[j]) ||
          item.compactName.includes(compactTerms[j])
        ) {
          results.push(item);
          break;
        }
      }
    }
    return results;
  }, [sourceItems, searchTerms]);

  const totalCount = filteredItems.length;
  const hasMore = visibleCount < totalCount;

  useEffect(() => {
    if (!hasMore || isInitialLoading) return;
    const node = sentinelRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        setPageState((prev) => {
          const current = prev.key === filterKey ? prev.count : PAGE_SIZE;
          return {
            key: filterKey,
            count: current + PAGE_SIZE,
          };
        });
      },
      { rootMargin: "400px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, isInitialLoading, filterKey]);

  const visibleItems = useMemo(
    () => filteredItems.slice(0, visibleCount),
    [filteredItems, visibleCount],
  );

  useEffect(() => {
    if (visibleItems.length === 0) return;

    const missingChunks = new Set<string>();
    for (let i = 0; i < visibleItems.length; i++) {
      const chunkId = visibleItems[i].chunkId;
      if (!getCachedIconChunk(chunkId)) {
        missingChunks.add(chunkId);
      }
    }
    if (missingChunks.size === 0) return;

    let cancelled = false;
    for (const chunkId of missingChunks) {
      loadIconChunk(chunkId)
        .then(() => {
          if (!cancelled) {
            setChunkVersion((v) => v + 1);
          }
        })
        .catch(() => {
          // keep other visible chunks rendering even if one fails
        });
    }

    return () => {
      cancelled = true;
    };
  }, [visibleItems, retryNonce]);

  const quickCopy = async (event: React.MouseEvent, item: IconIndexEntry) => {
    event.preventDefault();
    event.stopPropagation();
    let body = getCachedIconBody(item);
    if (body === undefined) {
      try {
        const chunk = await loadIconChunk(item.chunkId);
        body = chunk[item.chunkOffset];
      } catch {
        return;
      }
    }
    if (!body) return;
    const snippet = formatPackIconSnippet(
      item.pack,
      item.name,
      body,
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

  const expectedTotal = deferredQuery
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
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <h1 className="truncate text-lg font-semibold tracking-tight text-foreground">
            {pageTitle}
          </h1>
          <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
            {isInitialLoading
              ? expectedTotal.toLocaleString()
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

      {isInitialLoading ? (
        <div aria-busy="true" className="grid min-h-[50svh] place-items-center">
          <Loading />
        </div>
      ) : failedLoad && visibleItems.length === 0 ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-3 py-16 text-center text-sm text-muted-foreground"
        >
          <p>{isZh ? "图标加载失败，请重试。" : "Failed to load icons."}</p>
          <button
            type="button"
            onClick={() => {
              setFailedLoad(false);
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
            const body = getCachedIconBody(item);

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
                  {body !== undefined ? (
                    <PackIconSvg
                      body={body}
                      width={item.width}
                      height={item.height}
                      size={24}
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="size-6 animate-pulse rounded-md bg-foreground/[0.08] dark:bg-white/[0.1]"
                    />
                  )}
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
        <p role="status" className="py-12 text-center text-sm text-muted-foreground">
          {isZh ? "没有找到匹配的图标。" : "No icons match your search."}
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
