"use client";

import { useEffect, useRef, useState } from "react";
import { useLocalPath } from "@/components/i18n/useLocalPath";
import { cn } from "@/lib/utils";
import Sidebar from "./Sidebar";

const NAV_SPACE = 280;

function isDetailRoute(pathname: string) {
  const segments = pathname.split("/").filter(Boolean);
  if (segments[0] === "components" && segments.length >= 2) return true;
  if (segments[0] === "blocks" && segments.length >= 3) return true;
  if (segments[0] === "sounds" && segments.length >= 3) return true;
  if (segments[0] === "icons" && segments.length >= 3) return true;
  return false;
}

export default function DesktopShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [navOpen, setNavOpen] = useState(true);
  const pathname = useLocalPath();
  const isDetail = isDetailRoute(pathname);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // ?record hides the floating controls so a demo can be screen recorded clean
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("record")) return;
    document.documentElement.dataset.record = "";
    return () => {
      delete document.documentElement.dataset.record;
    };
  }, [pathname]);

  useEffect(() => {
    const hash = window.location.hash;
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target && scrollContainerRef.current?.contains(target)) {
      target.scrollIntoView({ block: "start" });
    } else {
      scrollContainerRef.current?.scrollTo({ top: 0 });
    }
  }, [pathname]);

  return (
    <div className="relative h-full">
      <Sidebar open={navOpen} setOpen={setNavOpen} />

      <div
        style={{ paddingLeft: navOpen ? NAV_SPACE : 0 }}
        className="h-full motion-safe:transition-[padding-left] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]"
      >
        <div
          ref={scrollContainerRef}
          className={cn(
            "no-scrollbar relative z-0 h-full overflow-x-hidden overflow-y-auto overscroll-contain",
            isDetail
              ? "bg-transparent"
              : "rounded-[45px] border border-border bg-background p-4 [corner-shape:squircle]",
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
