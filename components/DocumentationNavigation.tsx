import Link from "next/link";
import { useI18n } from "@/components/i18n/I18nProvider";
import { useLocalPath } from "@/components/i18n/useComponents";
import { DOC_TOPICS, GUIDE_PATHS, type GuidePageKey } from "@/lib/guide-pages";
import { cn } from "@/lib/utils";

const item =
  "flex rounded-lg px-3 py-2 transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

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
      <ul className="flex min-h-0 flex-col gap-0.5 overflow-y-auto overscroll-contain p-2 [scrollbar-width:thin]">
        {links.map(({ path, label, description }) => (
          <li key={path}>
            <Link
              href={href(path)}
              onClick={onNavigate}
              aria-current={pathname === path ? "page" : undefined}
              className={cn(item, "flex-col gap-0.5 aria-[current=page]:bg-muted")}
            >
              <span className="nav-text font-medium text-foreground">{label}</span>
              <span className="text-xs leading-snug text-muted-foreground">
                {description}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="shrink-0 border-t border-border/70 p-2">
        <a
          href="/llms.txt"
          onClick={onNavigate}
          className={cn(item, "items-center justify-between gap-3")}
        >
          <span className="nav-text font-mono tracking-normal text-foreground">llms.txt</span>
          <span className="text-xs leading-snug text-muted-foreground">
            {guides.llmsDescription}
          </span>
        </a>
      </div>
    </div>
  );
}
