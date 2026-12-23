"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useLocalPath } from "@/components/i18n/useComponents";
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

  // ?record hides the floating controls so a demo can be screen recorded clean
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("record")) return;
    document.documentElement.dataset.record = "";
    return () => {
      delete document.documentElement.dataset.record;
    };
  }, [pathname]);

  return (
    <div className="relative h-full">
      <Sidebar open={navOpen} setOpen={setNavOpen} />

      <motion.div
        initial={false}
        animate={{
          paddingLeft: navOpen ? NAV_SPACE : 0,
        }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="h-full"
      >
        <div
          key={pathname}
          className={cn(
            "no-scrollbar relative z-0 h-full overflow-x-hidden overflow-y-auto overscroll-contain",
            isDetail
              ? "bg-transparent"
              : "rounded-[45px] border border-border bg-background p-4 [corner-shape:squircle]",
          )}
        >
          {children}
        </div>
      </motion.div>
    </div>
  );
}
