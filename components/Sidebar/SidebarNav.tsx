"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Box,
  Download,
  HeartHandshake,
  History,
  LayoutGrid,
  LayoutTemplate,
  Palette,
  PanelsTopLeft,
  Shapes,
  Sparkles,
} from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { useComponents, useLocalPath } from "@/components/i18n/useComponents";
import { IconSidebarControls } from "@/components/icons/IconSidebarControls";
import { GlassTabs, type GlassTabOption } from "@/components/ui/glass-tab-bar";
import {
  BLOCK_CATEGORIES,
  BLOCK_NAV_ITEMS,
  ICON_CATEGORIES,
  resolveDocsModule,
  type DocsModule,
} from "@/lib/catalog-modules";
import {
  CATEGORY_ORDER,
  componentSlug,
  type ComponentCategory,
  type ComponentItem,
} from "@/lib/components";
import { DOC_TOPICS, GUIDE_PATHS } from "@/lib/guide-pages";
import { cn } from "@/lib/utils";
import { componentIcons } from "./icons";
import { SCROLL_FADE, SCROLL_SELECTOR } from "./SidebarScroll";

const ROW_CLASS =
  "flex min-h-8 items-center gap-2 rounded-lg px-2 py-1 text-[13px] leading-5 text-sidebar-foreground motion-safe:transition-colors hover:bg-sidebar-accent/65 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sidebar-ring focus-visible:outline-none md:min-h-7.5";

const ICON_CLASS = "size-4 shrink-0 text-sidebar-primary";
const ACTIVE_ROW = "bg-sidebar-accent font-semibold hover:bg-sidebar-accent";
const GROUP_LABEL = "px-2 pb-1 text-[11px] font-semibold text-sidebar-foreground/60";
const DOC_ICONS = {
  introduction: BookOpen,
  installation: Download,
  building: PanelsTopLeft,
  theming: Palette,
};

const rank = (category: ComponentCategory) => {
  const index = CATEGORY_ORDER.indexOf(category);
  return index === -1 ? CATEGORY_ORDER.length : index;
};

// bucketing keeps a category that is missing from CATEGORY_ORDER in the nav
function groupByCategory(components: ComponentItem[]) {
  const buckets = new Map<ComponentCategory, ComponentItem[]>();
  for (const component of components) {
    const bucket = buckets.get(component.category);
    if (bucket) bucket.push(component);
    else buckets.set(component.category, [component]);
  }
  return [...buckets.entries()]
    .sort(([a], [b]) => rank(a) - rank(b))
    .map(([category, items]) => ({ category, items }));
}

const SidebarGroup = ({
  label,
  items,
  activeHref,
  onNavigate,
}: {
  label: string;
  items: ComponentItem[];
  activeHref: string;
  onNavigate?: () => void;
}) => {
  const { href } = useI18n();
  const listRef = useRef<HTMLUListElement>(null);
  const [intentHref, setIntentHref] = useState<string>();

  // reveals the active row when landing straight on a page whose entry sits off-screen
  useEffect(() => {
    const item = listRef.current?.querySelector('[aria-current="page"]');
    const scroller = item?.closest<HTMLElement>(SCROLL_SELECTOR);
    if (!item || !scroller) return;

    const itemBox = item.getBoundingClientRect();
    const scrollBox = scroller.getBoundingClientRect();
    const above = itemBox.top - (scrollBox.top + SCROLL_FADE);
    const below = itemBox.bottom - (scrollBox.bottom - SCROLL_FADE);

    if (above < 0) scroller.scrollTop += above;
    else if (below > 0) scroller.scrollTop += below;
  }, [activeHref]);

  return (
    <div className="flex flex-col">
      <p className={GROUP_LABEL}>{label}</p>
      <ul ref={listRef} className="flex flex-col gap-px">
        {items.map((item) => {
          const isActive = item.href === activeHref;
          const Icon = componentIcons[componentSlug(item.href)] ?? Box;

          return (
            <li key={item.href}>
              <Link
                href={href(item.href)}
                prefetch={intentHref === item.href ? null : false}
                onClick={onNavigate}
                onMouseEnter={() => setIntentHref(item.href)}
                onFocus={() => setIntentHref(item.href)}
                aria-current={isActive ? "page" : undefined}
                className={cn(ROW_CLASS, isActive && ACTIVE_ROW)}
              >
                <Icon aria-hidden className={ICON_CLASS} strokeWidth={1.8} />
                {item.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

const SidebarNav = ({
  onNavigate,
  className,
}: {
  onNavigate?: () => void;
  className?: string;
}) => {
  const pathname = useLocalPath();
  const router = useRouter();
  const { m, lang, href } = useI18n();
  const isZh = lang === "zh";
  const activeModule = resolveDocsModule(pathname);
  const components = useComponents();
  const groups = useMemo(() => groupByCategory(components), [components]);
  const navRef = useRef<HTMLElement>(null);

  const moduleOptions = useMemo<readonly GlassTabOption<DocsModule>[]>(
    () => [
      {
        value: "components",
        label: m.common.nav.components,
        icon: <LayoutGrid className="size-3.5" />,
      },
      {
        value: "blocks",
        label: m.common.nav.blocks,
        icon: <LayoutTemplate className="size-3.5" />,
      },
      {
        value: "icons",
        label: m.common.nav.icons,
        icon: <Shapes className="size-3.5" />,
      },
    ],
    [m.common.nav.components, m.common.nav.blocks, m.common.nav.icons],
  );

  const handleModuleChange = (next: DocsModule) => {
    const target =
      next === "blocks" ? "/blocks" : next === "icons" ? "/icons" : "/components";
    router.push(href(target));
    onNavigate?.();
  };

  const siteGroups = [
    {
      label: m.guides.getStarted,
      links: [
        ...DOC_TOPICS.map((topic) => ({
          path: GUIDE_PATHS[topic],
          label: m.guides.pages[topic].title,
          Icon: DOC_ICONS[topic],
        })),
        { path: "/mcp", label: m.common.nav.ai, Icon: Sparkles },
      ],
    },
    {
      label: m.guides.resources,
      links: [
        { path: GUIDE_PATHS.changelog, label: m.common.nav.changelog, Icon: History },
        { path: GUIDE_PATHS.sponsors, label: m.common.nav.sponsors, Icon: HeartHandshake },
      ],
    },
  ];

  useEffect(() => {
    if (pathname.startsWith("/components/")) return;
    navRef.current?.closest<HTMLElement>(SCROLL_SELECTOR)?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <nav
      ref={navRef}
      aria-label={m.guides.contents}
      data-slot="sidebar-nav"
      className={cn("flex flex-col gap-2.5", className)}
    >
      <GlassTabs
        aria-label={isZh ? "切换模块" : "Switch module"}
        size="sm"
        options={moduleOptions}
        value={activeModule}
        onValueChange={handleModuleChange}
        className="grid w-full grid-cols-3 [&>button]:px-1.5 [&>button]:text-[11px]"
      />

      {activeModule === "blocks" ? (
        <>
          <div>
            <p className={GROUP_LABEL}>{isZh ? "概览" : "Overview"}</p>
            <Link
              href={href("/blocks")}
              onClick={onNavigate}
              aria-current={pathname === "/blocks" ? "page" : undefined}
              className={cn(ROW_CLASS, pathname === "/blocks" && ACTIVE_ROW)}
            >
              <LayoutTemplate aria-hidden className={ICON_CLASS} strokeWidth={1.8} />
              <span className="min-w-0 flex-1 truncate">
                {isZh ? "全部代码块" : "All Blocks"}
              </span>
              <span className="font-mono text-[11px] text-sidebar-foreground/45">
                {BLOCK_NAV_ITEMS.length}
              </span>
            </Link>
          </div>

          <div>
            <p className={GROUP_LABEL}>{isZh ? "分类" : "Categories"}</p>
            <ul className="flex flex-col gap-px">
              {BLOCK_CATEGORIES.map(({ slug, href: catHref, label, Icon, count }) => {
                const isActive = pathname === catHref;
                return (
                  <li key={slug}>
                    <Link
                      href={href(catHref)}
                      onClick={onNavigate}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(ROW_CLASS, isActive && ACTIVE_ROW)}
                    >
                      <Icon aria-hidden className={ICON_CLASS} strokeWidth={1.8} />
                      <span className="min-w-0 flex-1 truncate">
                        {isZh ? label.zh : label.en}
                      </span>
                      <span className="font-mono text-[11px] text-sidebar-foreground/45">
                        {count}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <p className={GROUP_LABEL}>{isZh ? "全部示例" : "Featured"}</p>
            <ul className="flex flex-col gap-px">
              {BLOCK_NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <Link
                    href={href(item.href)}
                    onClick={onNavigate}
                    className={ROW_CLASS}
                  >
                    <span className="min-w-0 flex-1 truncate">
                      {isZh ? item.label.zh : item.label.en}
                    </span>
                    <span className="font-mono text-[10px] text-sidebar-foreground/45">
                      {item.id}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </>
      ) : activeModule === "icons" ? (
        <>
          <IconSidebarControls />

          <div>
            <p className={GROUP_LABEL}>{isZh ? "概览" : "Overview"}</p>
            <Link
              href={href("/icons")}
              onClick={onNavigate}
              aria-current={pathname === "/icons" ? "page" : undefined}
              className={cn(ROW_CLASS, pathname === "/icons" && ACTIVE_ROW)}
            >
              <Shapes aria-hidden className={ICON_CLASS} strokeWidth={1.8} />
              <span className="min-w-0 flex-1 truncate">
                {isZh ? "全部图标" : "All Icons"}
              </span>
            </Link>
          </div>

          <div>
            <p className={GROUP_LABEL}>{isZh ? "图标分类" : "Categories"}</p>
            <ul className="flex flex-col gap-px">
              {ICON_CATEGORIES.map(({ slug, href: catHref, label, Icon }) => {
                const isActive = pathname === catHref;
                return (
                  <li key={slug}>
                    <Link
                      href={href(catHref)}
                      onClick={onNavigate}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(ROW_CLASS, isActive && ACTIVE_ROW)}
                    >
                      <Icon aria-hidden className={ICON_CLASS} strokeWidth={1.8} />
                      <span className="min-w-0 flex-1 truncate">
                        {isZh ? label.zh : label.en}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </>
      ) : (
        <>
          {siteGroups.map(({ label, links }) => (
            <div key={label}>
              <p className={GROUP_LABEL}>{label}</p>
              <ul className="flex flex-col gap-px">
                {links.map(({ path, label, Icon }) => (
                  <li key={path}>
                    <Link
                      href={href(path)}
                      onClick={onNavigate}
                      aria-current={pathname === path ? "page" : undefined}
                      className={cn(ROW_CLASS, pathname === path && ACTIVE_ROW)}
                    >
                      <Icon aria-hidden className={ICON_CLASS} strokeWidth={1.8} />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <p className={GROUP_LABEL}>{m.common.nav.components}</p>
            <Link
              href={href("/components")}
              onClick={onNavigate}
              aria-current={pathname === "/components" ? "page" : undefined}
              className={cn(ROW_CLASS, pathname === "/components" && ACTIVE_ROW)}
            >
              <LayoutGrid aria-hidden className={ICON_CLASS} strokeWidth={1.8} />
              {m.common.viewAll}
            </Link>
          </div>
          {groups.map((group) => (
            <SidebarGroup
              key={group.category}
              label={m.common.categories[group.category]}
              items={group.items}
              activeHref={pathname}
              onNavigate={onNavigate}
            />
          ))}
        </>
      )}
    </nav>
  );
};

export default SidebarNav;
