"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Squircle } from "@squircle-js/react";
import {
  AudioLines,
  BookOpen,
  Box,
  ChevronRight,
  Download,
  HeartHandshake,
  History,
  LayoutGrid,
  Palette,
  PanelsTopLeft,
  Shapes,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { CommandMenuTrigger } from "@/components/CommandMenuTrigger";
import { effectPages } from "@/components/effects/catalog";
import GitHubLink from "@/components/GitHubLink";
import NavLogo from "@/components/NavLogo";
import SoundToggle from "@/components/SoundToggle";
import ThemeToggle from "@/components/ThemeToggle";
import { useI18n } from "@/components/i18n/I18nProvider";
import LanguageSelect from "@/components/i18n/LanguageSelect";
import { useComponentSections, useLocalPath } from "@/components/i18n/useComponents";
import { IconSidebarControls } from "@/components/icons/IconSidebarControls";
import { soundCategories } from "@/components/sounds/catalog";
import { buildVersion } from "@/components/ui/app-info";
import {
  BLOCK_CATEGORIES,
  ICON_CATEGORIES,
  resolveDocsModule,
  type DocsModule,
} from "@/lib/catalog-modules";
import { componentSlug } from "@/lib/components";
import { DOC_TOPICS, GUIDE_PATHS } from "@/lib/guide-pages";
import { cn } from "@/lib/utils";
import { blockIcons, componentIcons } from "./icons";
import SidebarModuleSelect from "./SidebarModuleSelect";

const version = buildVersion(
  process.env.NEXT_PUBLIC_BUILD_TIME,
  "Asia/Shanghai",
);

const DOC_ICONS: Record<(typeof DOC_TOPICS)[number], LucideIcon> = {
  introduction: BookOpen,
  installation: Download,
  building: PanelsTopLeft,
  theming: Palette,
};

type CatalogRow = {
  path: string;
  label: string;
  Icon: LucideIcon;
  prefetchOnIntent?: boolean;
};

function InsetGroup({
  label,
  rows,
  showCount = false,
  activeHref,
  onSelect,
}: {
  label: string;
  rows: CatalogRow[];
  showCount?: boolean;
  activeHref: string;
  onSelect?: (path: string) => void;
}) {
  const { href } = useI18n();
  const [intentHref, setIntentHref] = useState<string>();

  return (
    <section className="flex flex-col gap-1.5">
      <h2 className="nav-text flex items-center justify-between px-3.5 font-medium text-foreground/65">
        {label}
        {showCount && <span className="font-mono text-xs tracking-normal tabular-nums">{rows.length}</span>}
      </h2>
      <Squircle asChild cornerRadius={20} cornerSmoothing={1}>
        <ul className="overflow-hidden bg-white dark:bg-[#1C1C1E]">
          {rows.map(({ path, label: rowLabel, Icon, prefetchOnIntent }, index) => {
            const isActive = path === activeHref;

            return (
              <li key={path} className="relative">
                {index > 0 && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute top-0 right-0 left-11.5 h-px bg-black/[0.06] dark:bg-white/[0.08]"
                  />
                )}
                <Link
                  href={href(path)}
                  prefetch={
                    prefetchOnIntent
                      ? intentHref === path
                        ? null
                        : false
                      : undefined
                  }
                  onClick={() => onSelect?.(path)}
                  onMouseEnter={
                    prefetchOnIntent ? () => setIntentHref(path) : undefined
                  }
                  onFocus={
                    prefetchOnIntent ? () => setIntentHref(path) : undefined
                  }
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-3 px-3.5 py-2 text-base text-foreground transition-colors active:bg-black/[0.04] focus-visible:bg-black/[0.04] focus-visible:outline-none dark:active:bg-white/[0.06] dark:focus-visible:bg-white/[0.06]",
                    isActive && "font-medium",
                  )}
                >
                  <Icon
                    aria-hidden
                    className="size-[18px] shrink-0 text-primary"
                    strokeWidth={1.8}
                  />
                  <span className="min-w-0 flex-1 truncate">{rowLabel}</span>
                  {isActive && (
                    <span
                      aria-hidden
                      className="size-1.5 shrink-0 rounded-full bg-primary"
                    />
                  )}
                  <ChevronRight
                    aria-hidden
                    className="size-4 shrink-0 text-foreground/25"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </Squircle>
    </section>
  );
}

export default function MobileSidebar({
  onSelect,
}: {
  onSelect?: (path: string) => void;
}) {
  const pathname = useLocalPath();
  const { m, lang, href } = useI18n();
  const isZh = lang === "zh";
  const [selectedModule, setSelectedModule] = useState<DocsModule>(() =>
    resolveDocsModule(pathname),
  );
  const catalogRef = useRef<HTMLDivElement>(null);
  const groups = useComponentSections();

  useEffect(() => {
    const catalog = catalogRef.current;
    if (!catalog || selectedModule === "icons") return;
    const row = catalog.querySelector('nav [aria-current="page"]');
    if (!row) {
      catalog.scrollTop = 0;
      return;
    }
    const bounds = catalog.getBoundingClientRect();
    const top = catalog.querySelector("header")?.getBoundingClientRect().bottom ?? bounds.top;
    const item = row.getBoundingClientRect();
    if (item.top < top || item.bottom > bounds.bottom) {
      catalog.scrollTop += (item.top + item.bottom - top - bounds.bottom) / 2;
    }
  }, [pathname, selectedModule]);

  const getStartedRows: CatalogRow[] = [
    ...DOC_TOPICS.map((topic) => ({
      path: GUIDE_PATHS[topic],
      label: m.guides.pages[topic].title,
      Icon: DOC_ICONS[topic],
    })),
    { path: "/mcp", label: m.common.nav.ai, Icon: Sparkles },
  ];

  const resourceRows: CatalogRow[] = [
    {
      path: GUIDE_PATHS.changelog,
      label: m.common.nav.changelog,
      Icon: History,
    },
    {
      path: GUIDE_PATHS.sponsors,
      label: m.common.nav.sponsors,
      Icon: HeartHandshake,
    },
  ];

  const allComponentsRows: CatalogRow[] = [
    {
      path: "/components",
      label: m.common.viewAll,
      Icon: LayoutGrid,
    },
  ];

  const iconOverviewRows: CatalogRow[] = [
    {
      path: "/icons",
      label: isZh ? "全部图标" : "All Icons",
      Icon: Shapes,
    },
  ];

  const iconCategoryRows: CatalogRow[] = ICON_CATEGORIES.map((item) => ({
    path: item.href,
    label: isZh ? item.label.zh : item.label.en,
    Icon: item.Icon,
  }));

  const soundOverviewRows: CatalogRow[] = [
    {
      path: "/sounds",
      label: isZh ? "全部音效" : "All Sounds",
      Icon: AudioLines,
    },
  ];

  const effectRows: CatalogRow[] = effectPages.map((item) => ({
    path: item.path,
    label: item.label[lang],
    Icon: Sparkles,
    prefetchOnIntent: true,
  }));

  return (
    <div
      ref={catalogRef}
      data-slot="mobile-catalog"
      className="no-scrollbar flex h-full flex-col overflow-x-hidden overflow-y-auto overscroll-contain bg-[#F2F2F7] text-foreground dark:bg-black"
    >
      <header className="sticky top-0 z-20 flex shrink-0 flex-col gap-2.5 bg-[#F2F2F7]/85 px-4 pt-3 pb-2.5 backdrop-blur-xl dark:bg-black/85">
        <div className="flex min-h-9 items-center justify-between gap-2">
          <Link
            href={href("/")}
            onClick={() => onSelect?.("/")}
            className="flex min-w-0 items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-sidebar-ring"
          >
            <NavLogo />
            <span className="font-runde text-[20px] leading-tight font-bold tracking-tight whitespace-nowrap">
              One UI
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-1.5">
            <GitHubLink
              rel="noopener"
              className="grid size-8 shrink-0 place-items-center rounded-full bg-white/90 text-foreground/80 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-white hover:text-foreground focus-visible:outline-2 focus-visible:outline-sidebar-ring dark:bg-[#1C1C1E] dark:hover:bg-[#2C2C2E]"
            />
            <LanguageSelect
              side="bottom"
              className="h-8 rounded-full bg-white/90 px-2.5 text-foreground/80 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-white hover:text-foreground dark:bg-[#1C1C1E] dark:hover:bg-[#2C2C2E] [&>svg]:size-3.5"
            />
            <SoundToggle className="size-8 bg-transparent p-2 [&>svg]:size-4" />
            <ThemeToggle className="size-8 rounded-full bg-white/90 p-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-white dark:bg-[#1C1C1E] dark:hover:bg-[#2C2C2E] [&_svg]:size-4" />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <SidebarModuleSelect
            value={selectedModule}
            onValueChange={setSelectedModule}
            className="bg-white/90 hover:bg-white dark:bg-[#1C1C1E] dark:hover:bg-[#2C2C2E]"
          />
          <CommandMenuTrigger className="min-w-0 flex-1" />
        </div>
      </header>

      <nav
        aria-label={m.guides.contents}
        className="flex flex-col gap-5 px-4 pt-2 pb-10"
      >
        {selectedModule === "docs" ? (
          <>
            <InsetGroup
              label={m.guides.getStarted}
              rows={getStartedRows}
              activeHref={pathname}
              onSelect={onSelect}
            />
            <InsetGroup
              label={m.guides.resources}
              rows={resourceRows}
              activeHref={pathname}
              onSelect={onSelect}
            />
          </>
        ) : selectedModule === "blocks" ? (
          BLOCK_CATEGORIES.map(({ slug, label, items }) => (
            <InsetGroup
              key={slug}
              showCount
              label={label[lang]}
              rows={items.map((item) => ({
                path: item.href,
                label: item.label[lang],
                Icon: blockIcons[item.id],
                prefetchOnIntent: true,
              }))}
              activeHref={pathname}
              onSelect={onSelect}
            />
          ))
        ) : selectedModule === "sounds" ? (
          <>
            <InsetGroup
              label={isZh ? "概览" : "Overview"}
              rows={soundOverviewRows}
              activeHref={pathname}
              onSelect={onSelect}
            />
            {soundCategories.map(({ slug, label, items }) => (
              <InsetGroup
                key={slug}
                showCount
                label={label[lang]}
                rows={items.map((item) => ({
                  path: item.path,
                  label: item.label[lang],
                  Icon: AudioLines,
                  prefetchOnIntent: true,
                }))}
                activeHref={pathname}
                onSelect={onSelect}
              />
            ))}
          </>
        ) : selectedModule === "effects" ? (
          <InsetGroup
            showCount
            label={m.common.nav.effects}
            rows={effectRows}
            activeHref={pathname === "/effects" ? effectPages[0].path : pathname}
            onSelect={onSelect}
          />
        ) : selectedModule === "icons" ? (
          <>
            <IconSidebarControls className="border-0 bg-white dark:bg-[#1C1C1E]" />
            <InsetGroup
              label={isZh ? "概览" : "Overview"}
              rows={iconOverviewRows}
              activeHref={pathname}
              onSelect={onSelect}
            />
            <InsetGroup
              label={isZh ? "图标分类" : "Categories"}
              rows={iconCategoryRows}
              activeHref={pathname}
              onSelect={onSelect}
            />
          </>
        ) : (
          <>
            <InsetGroup
              label={m.common.nav.components}
              rows={allComponentsRows}
              activeHref={pathname}
              onSelect={onSelect}
            />

            {groups.map((group) => (
              <InsetGroup
                key={group.id}
                showCount
                label={m.common.categories[group.id]}
                rows={group.items.map((item) => ({
                  path: item.href,
                  label: item.name,
                  Icon: componentIcons[componentSlug(item.href)] ?? Box,
                  prefetchOnIntent: true,
                }))}
                activeHref={pathname}
                onSelect={onSelect}
              />
            ))}
          </>
        )}
        {version !== "unknown" && (
          <p
            className="px-3.5 font-mono text-[11px] text-foreground/35 select-none"
            title={version}
          >
            {version}
          </p>
        )}
      </nav>
    </div>
  );
}
