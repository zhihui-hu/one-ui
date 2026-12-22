import Link from "next/link";
import { ArrowRight, Box, History, LayoutGrid } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { useLocalPath } from "@/components/i18n/useComponents";
import { componentIcons } from "@/components/Sidebar/icons";
import {
  componentSlug,
  components,
  gallerySections,
  localizeComponent,
} from "@/lib/components";
import { GUIDE_PATHS } from "@/lib/guide-pages";
import { format } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";

export default function ComponentNavigation({
  className,
  onNavigate,
}: {
  className?: string;
  onNavigate: () => void;
}) {
  const { m, href } = useI18n();
  const pathname = useLocalPath();
  const latest = m.guides.pages.changelog.sections[0];

  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      <div className="flex min-h-11 shrink-0 items-center justify-between gap-2 border-b border-border/70 px-2 lg:min-h-9 lg:px-1">
        <span className="flex min-w-0 items-center gap-2 pl-2 text-xs font-medium text-muted-foreground">
          <LayoutGrid aria-hidden className="size-4 shrink-0" strokeWidth={1.8} />
          {format(m.common.componentsTotal, { count: components.length })}
        </span>
        <Link
          href={href("/components")}
          onClick={onNavigate}
          aria-current={pathname === "/components" ? "page" : undefined}
          className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg px-2 text-xs font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring lg:min-h-8"
        >
          {m.common.viewAll}
          <ArrowRight aria-hidden className="size-3.5" />
        </Link>
      </div>

      <div className="min-h-0 overflow-y-auto overscroll-contain px-2 pb-1 [scrollbar-width:thin] lg:px-1">
        {gallerySections.map(({ id, items }) => (
          <section key={id} className="not-first:mt-1 not-first:border-t not-first:border-border/60">
            <h2 className="group-label flex h-6 items-center gap-1.5 px-2 text-muted-foreground">
              {m.common.categories[id]}
              <span className="font-mono text-[11px] tracking-normal tabular-nums">{items.length}</span>
            </h2>
            <ul className="grid gap-x-1 lg:grid-cols-2">
              {items.map((source) => {
                const item = localizeComponent(source, m.components);
                const Icon = componentIcons[componentSlug(item.href)] ?? Box;

                return (
                  <li key={item.href} className="min-w-0">
                    <Link
                      href={href(item.href)}
                      prefetch={false}
                      title={item.description}
                      onClick={onNavigate}
                      aria-current={pathname === item.href ? "page" : undefined}
                      className="flex min-h-11 items-center gap-2 rounded-lg px-2 py-1 text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-[current=page]:bg-muted aria-[current=page]:font-medium lg:min-h-8"
                    >
                      <Icon
                        aria-hidden
                        className="size-4 shrink-0 text-sidebar-primary"
                        strokeWidth={1.8}
                      />
                      <span className="min-w-0">
                        <span className="nav-text block truncate">
                          {item.name}
                        </span>
                        {item.description && (
                          <span className="block truncate text-xs leading-4 text-muted-foreground lg:[@media(hover:hover)]:sr-only">
                            {item.description}
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <div className="flex min-h-11 shrink-0 items-center border-t border-border/70 px-2 lg:min-h-9 lg:px-1">
        <Link
          href={href(GUIDE_PATHS.changelog)}
          onClick={onNavigate}
          className="nav-text flex min-h-10 w-full items-center gap-2 rounded-lg px-2 hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring lg:min-h-8"
        >
          <History aria-hidden className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.8} />
          <span className="flex flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="font-medium">{m.common.categories.new}</span>
            {latest && (
              <time dateTime={latest.id} className="text-xs text-muted-foreground">
                {latest.heading}
              </time>
            )}
          </span>
          <ArrowRight aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
        </Link>
      </div>
    </div>
  );
}
