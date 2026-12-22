import Link from "next/link";
import { useI18n } from "@/components/i18n/I18nProvider";
import { useLocalPath } from "@/components/i18n/useComponents";
import { DOC_TOPICS, GUIDE_PATHS, type GuidePageKey } from "@/lib/guide-pages";
import { cn } from "@/lib/utils";

const row =
  "grid min-h-11 grid-cols-1 content-center items-center gap-x-2 rounded-lg px-2 py-1 hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring lg:min-h-8 lg:grid-cols-[25%_minmax(0,1fr)]";

export default function DocumentationNavigation({
  className,
  onNavigate,
}: {
  className?: string;
  onNavigate: () => void;
}) {
  const { m, href } = useI18n();
  const pathname = useLocalPath();
  const { guides } = m;
  const guideLink = (key: GuidePageKey) => ({
    path: GUIDE_PATHS[key],
    label: guides.pages[key].title,
    description: guides.pages[key].description,
  });
  const links = [
    ...DOC_TOPICS.map(guideLink),
    { path: "/mcp", label: m.common.nav.ai, description: m.mcp.description },
    guideLink("changelog"),
    guideLink("sponsors"),
  ];

  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      <ul className="min-h-0 overflow-y-auto overscroll-contain px-2 py-1 [scrollbar-width:thin] lg:px-1">
        {links.map(({ path, label, description }) => (
          <li key={path}>
            <Link
              href={href(path)}
              title={description}
              onClick={onNavigate}
              aria-current={pathname === path ? "page" : undefined}
              className={cn(row, "aria-[current=page]:bg-muted")}
            >
              <span className="nav-text font-medium">{label}</span>
              <span className="truncate text-xs leading-4 text-muted-foreground">
                {description}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="shrink-0 border-t border-border/70 px-2 py-0.5 lg:px-1">
        <a
          href="/llms.txt"
          title={guides.llmsDescription}
          onClick={onNavigate}
          className={row}
        >
          <span className="nav-text font-mono tracking-normal">llms.txt</span>
          <span className="text-xs leading-4 text-muted-foreground lg:truncate">
            {guides.llmsDescription}
          </span>
        </a>
      </div>
    </div>
  );
}
