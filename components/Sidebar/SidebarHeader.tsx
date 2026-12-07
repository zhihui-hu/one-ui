"use client";

import Link from "next/link";
import { useI18n } from "@/components/i18n/I18nProvider";
import { CommandMenuTrigger } from "@/components/CommandMenuTrigger";
import GitHubLink from "@/components/GitHubLink";
import NavLogo from "@/components/NavLogo";
import { buildVersion } from "@/components/ui/app-info";

const version = buildVersion(
  process.env.NEXT_PUBLIC_BUILD_TIME,
  "Asia/Shanghai",
);

export default function SidebarHeader({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  const { href } = useI18n();
  return (
    <div className="flex shrink-0 flex-col gap-3">
      <div className="flex min-h-9 items-center justify-between gap-2 pl-11">
        <Link
          href={href("/")}
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-1.5 rounded-md focus-visible:outline-2 focus-visible:outline-sidebar-ring"
        >
          <NavLogo />
          <span className="flex min-w-0 flex-col">
            <span className="font-runde text-base leading-tight font-semibold whitespace-nowrap">
              One UI
            </span>
            {version !== "unknown" && (
              <span
                className="truncate font-mono text-[10px] leading-tight text-sidebar-foreground/65"
                title={version}
              >
                {version}
              </span>
            )}
          </span>
        </Link>
        <GitHubLink
          rel="noopener"
          className="grid size-8 shrink-0 place-items-center rounded-xl hover:bg-sidebar-accent focus-visible:outline-2 focus-visible:outline-sidebar-ring"
        />
      </div>
      <CommandMenuTrigger onClick={onNavigate} />
    </div>
  );
}
