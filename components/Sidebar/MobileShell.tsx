"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
} from "motion/react";
import { ChevronLeft } from "lucide-react";
import BlockPanel from "@/components/blocks/BlockPanel";
import { Card } from "@/components/ui/card";
import SoundToggle from "@/components/SoundToggle";
import ThemeToggle from "@/components/ThemeToggle";
import { useI18n } from "@/components/i18n/I18nProvider";
import {
  useActiveComponent,
  useLocalPath,
} from "@/components/i18n/useComponents";
import { BLOCKS } from "@/lib/blocks";
import { ICON_CATEGORIES, resolveDocsModule } from "@/lib/catalog-modules";
import { DOC_TOPICS, GUIDE_PATHS } from "@/lib/guide-pages";
import { cn } from "@/lib/utils";
import DescriptionContent from "../Description/DescriptionContent";
import SourceSection from "../Description/SourceSection";
import MobileSidebar from "./MobileSidebar";

const IOS_SPRING = {
  type: "spring",
  stiffness: 360,
  damping: 36,
  mass: 0.9,
} as const;
const EDGE_THRESHOLD = 28;
const POP_PROGRESS_THRESHOLD = 0.3;
const POP_VELOCITY_THRESHOLD = 0.45;

function isRootCatalogPath(pathname: string) {
  return pathname === "/" || pathname === "/components";
}

type DragState = {
  pointerId: number;
  startX: number;
  startY: number;
  lastX: number;
  lastTime: number;
  velocityX: number;
  viewportWidth: number;
  locked: "horizontal" | "vertical" | null;
};

export default function MobileShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const item = useActiveComponent();
  const pathname = useLocalPath();
  const { m, lang } = useI18n();
  const isZh = lang === "zh";
  const activeModule = resolveDocsModule(pathname);
  const reducedMotion = useReducedMotion();
  const isPreview = pathname.startsWith("/components/");
  const block = BLOCKS.find((entry) => entry.href === pathname);

  const [showDetail, setShowDetail] = useState(
    () => !isRootCatalogPath(pathname),
  );
  const [isDragging, setIsDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const detailScrollRef = useRef<HTMLDivElement>(null);
  const prevPathRef = useRef(pathname);
  const animRef = useRef<AnimationPlaybackControls | null>(null);
  const dragRef = useRef<DragState | null>(null);

  // 0 shows the catalog root screen, 1 shows the pushed detail screen
  const progress = useMotionValue(isRootCatalogPath(pathname) ? 0 : 1);

  const detailX = useTransform(progress, [0, 1], ["100%", "0%"]);
  const catalogX = useTransform(progress, [0, 1], ["0%", "-24%"]);
  const catalogDimOpacity = useTransform(progress, [0, 1], [0, 0.24]);
  const detailShadowOpacity = useTransform(progress, [0, 0.08, 1], [0, 1, 1]);

  const animateTo = useCallback(
    (target: 0 | 1) => {
      animRef.current?.stop();
      if (reducedMotion) {
        progress.set(target);
        return;
      }
      animRef.current = animate(progress, target, IOS_SPRING);
    },
    [progress, reducedMotion],
  );

  // push to detail whenever navigation moves to a new route
  useEffect(() => {
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;
    const target = window.location.hash && document.getElementById(window.location.hash.slice(1));
    if (target && detailScrollRef.current?.contains(target)) {
      target.scrollIntoView({ block: "start" });
    } else {
      detailScrollRef.current?.scrollTo({ top: 0 });
    }
    setShowDetail(true);
    animateTo(1);
  }, [pathname, animateTo]);

  useEffect(() => {
    return () => {
      animRef.current?.stop();
    };
  }, []);

  const pushDetail = useCallback(() => {
    setShowDetail(true);
    animateTo(1);
  }, [animateTo]);

  const popToCatalog = useCallback(() => {
    setShowDetail(false);
    animateTo(0);
  }, [animateTo]);

  useEffect(() => {
    if (!showDetail) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") popToCatalog();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showDetail, popToCatalog]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!showDetail || event.button !== 0) return;
    if (event.clientX > EDGE_THRESHOLD) return;

    const width = containerRef.current?.clientWidth || window.innerWidth;
    const now = performance.now();
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastTime: now,
      velocityX: 0,
      viewportWidth: Math.max(width, 1),
      locked: null,
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;

    if (drag.locked === null) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (dx > Math.abs(dy)) {
        drag.locked = "horizontal";
        animRef.current?.stop();
        setIsDragging(true);
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // ignore if capture is unavailable on synthetic events
        }
      } else {
        drag.locked = "vertical";
        return;
      }
    }

    if (drag.locked !== "horizontal") return;

    const now = performance.now();
    const dt = now - drag.lastTime;
    if (dt > 0) {
      drag.velocityX = (event.clientX - drag.lastX) / dt;
    }
    drag.lastX = event.clientX;
    drag.lastTime = now;

    const clampedDx = Math.max(0, Math.min(drag.viewportWidth, dx));
    progress.set(1 - clampedDx / drag.viewportWidth);
  };

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;

    if (drag.locked !== "horizontal") return;

    setIsDragging(false);
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // ignore if capture was already released
    }

    const dx = Math.max(0, event.clientX - drag.startX);
    const shouldPop =
      dx > drag.viewportWidth * POP_PROGRESS_THRESHOLD ||
      drag.velocityX > POP_VELOCITY_THRESHOLD;

    if (shouldPop) {
      popToCatalog();
    } else {
      animateTo(1);
    }
  };

  const backLabel = m.common.nav[activeModule];

  const pageTitle = (() => {
    if (item?.name) return item.name;
    for (const topic of DOC_TOPICS) {
      if (GUIDE_PATHS[topic] === pathname) return m.guides.pages[topic].title;
    }
    if (block) return block.label[lang];
    const iconCat = ICON_CATEGORIES.find((cat) => cat.href === pathname);
    if (iconCat) return isZh ? iconCat.label.zh : iconCat.label.en;
    if (pathname === "/blocks") return m.common.nav.blocks;
    if (pathname === "/icons") return m.common.nav.icons;
    if (pathname === "/mcp") return m.common.nav.ai;
    if (pathname === GUIDE_PATHS.changelog) return m.common.nav.changelog;
    if (pathname === GUIDE_PATHS.sponsors) return m.common.nav.sponsors;
    if (pathname === "/components") return m.common.nav.components;
    return "One UI";
  })();

  return (
    <div
      ref={containerRef}
      data-slot="mobile-shell"
      className="relative h-full w-full overflow-hidden bg-[#F2F2F7] dark:bg-black"
    >
      <motion.div
        style={reducedMotion ? undefined : { x: catalogX }}
        aria-hidden={showDetail && !isDragging}
        className={cn(
          "absolute inset-0 z-0 h-full w-full will-change-transform",
          showDetail && !isDragging && "pointer-events-none",
        )}
      >
        <MobileSidebar key={activeModule} onSelect={pushDetail} />
        <motion.div
          aria-hidden
          style={{ opacity: reducedMotion ? 0 : catalogDimOpacity }}
          className="pointer-events-none absolute inset-0 z-30 bg-black"
        />
      </motion.div>

      <motion.div
        style={{
          x: reducedMotion ? (showDetail ? "0%" : "100%") : detailX,
        }}
        aria-hidden={!showDetail && !isDragging}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        className={cn(
          "absolute inset-0 z-10 flex h-full w-full touch-pan-y flex-col bg-[#F2F2F7] will-change-transform dark:bg-black",
          !showDetail && !isDragging && "pointer-events-none",
        )}
      >
        <motion.div
          aria-hidden
          style={{ opacity: reducedMotion ? 0 : detailShadowOpacity }}
          className="pointer-events-none absolute inset-y-0 -left-4 w-4 bg-gradient-to-l from-black/15 to-transparent dark:from-black/40"
        />

        <header className="sticky top-0 z-30 grid h-12 shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 border-b border-black/[0.06] bg-[#F2F2F7]/85 px-2 backdrop-blur-xl dark:border-white/[0.08] dark:bg-black/85">
          <div className="flex min-w-0 items-center justify-start">
            <button
              type="button"
              onClick={popToCatalog}
              className="flex h-9 max-w-full cursor-pointer items-center gap-0.5 rounded-lg px-1.5 text-[15px] font-medium text-primary transition-opacity active:opacity-60 focus-visible:outline-2 focus-visible:outline-sidebar-ring"
            >
              <ChevronLeft aria-hidden className="-ml-1 size-5 shrink-0" />
              <span className="truncate">{backLabel}</span>
            </button>
          </div>

          <h1 className="max-w-[52vw] truncate text-center text-[15px] font-semibold text-foreground">
            {pageTitle}
          </h1>

          <div className="flex items-center justify-end">
            <SoundToggle className="size-8 bg-transparent p-2 [&>svg]:size-4" />
            <ThemeToggle className="size-8 bg-transparent p-1.5 hover:bg-accent [&_svg]:size-4" />
          </div>
        </header>

        <div
          ref={detailScrollRef}
          key={pathname}
          className="no-scrollbar min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain"
        >
          <div className="flex flex-col gap-3 px-3 pt-3 pb-6">
            {block ? (
              <>
                {children}
                <BlockPanel key={block.id} block={block} />
              </>
            ) : (
              <Card
                cornerRadius={24}
                className={cn(
                  "relative shrink-0",
                  isPreview ? "h-[80svh]" : "min-h-[calc(100svh-5rem)]",
                )}
                style={{ padding: "1rem", gap: 0 }}
              >
                {children}
              </Card>
            )}

            {isPreview && (
              <Card cornerRadius={24} style={{ padding: "1.5rem", gap: 0 }}>
                <DescriptionContent item={item} showSourceHint={false} />
              </Card>
            )}

            {item?.registry && (
              <Card cornerRadius={24} style={{ padding: "1.5rem", gap: 0 }}>
                <SourceSection key={item.registry} registry={item.registry} />
              </Card>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
