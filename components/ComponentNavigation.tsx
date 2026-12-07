import Link from "next/link";
import { ArrowRight, Box, LayoutGrid } from "lucide-react";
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

const sections = gallerySections.filter(({ id }) => id !== "new");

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
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border/70 px-2.5 py-1">
        <span className="flex min-w-0 items-center gap-2 text-xs font-medium text-muted-foreground">
          <LayoutGrid aria-hidden className="size-4 shrink-0" />
          {format(m.common.componentsTotal, { count: components.length })}
        </span>
        <Link
          href={href("/components")}
          onClick={onNavigate}
          aria-current={pathname === "/components" ? "page" : undefined}
          className="flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
        >
          {m.common.viewAll}
          <ArrowRight aria-hidden className="size-3.5" />
        </Link>
      </div>

      <div className="min-h-0 overflow-y-auto overscroll-contain p-1.5 [scrollbar-gutter:stable]">
        {sections.map(({ id, items }) => (
          <section key={id} className="py-1">
            <h2 className="px-2 pb-0.5 text-xs font-semibold text-muted-foreground">
              {m.common.categories[id]}
            </h2>
            <ul className="grid gap-x-1.5 gap-y-0.5 lg:grid-cols-2">
              {items.map((source) => {
                const item = localizeComponent(source, m.components);
                const Icon = componentIcons[componentSlug(item.href)] ?? Box;

                return (
                  <li key={item.href} className="min-w-0">
                    <Link
                      href={href(item.href)}
                      prefetch={false}
                      onClick={onNavigate}
                      aria-current={pathname === item.href ? "page" : undefined}
                      className="flex h-full items-start gap-2 rounded-lg px-2 py-1.5 text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-[current=page]:bg-muted"
                    >
                      <Icon
                        aria-hidden
                        className="mt-0.5 size-4 shrink-0 text-sidebar-primary"
                        strokeWidth={1.8}
                      />
                      <span className="min-w-0">
                        <span className="block text-[13px] font-medium leading-[18px]">
                          {item.name}
                        </span>
                        {item.description && (
                          <span className="line-clamp-1 text-xs leading-4 text-muted-foreground">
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
      <div className="shrink-0 border-t border-border/70 px-1.5 py-1">
        <Link
          href={href(GUIDE_PATHS.changelog)}
          onClick={onNavigate}
          className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[13px] hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        >
          <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="font-medium">{m.common.categories.new}</span>
            {latest && (
              <time dateTime={latest.id} className="text-xs text-muted-foreground">
                {latest.heading}
              </time>
            )}
          </span>
          <ArrowRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        </Link>
      </div>
    </div>
  );
}
