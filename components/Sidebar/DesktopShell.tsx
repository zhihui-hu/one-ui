"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useLocalPath } from "@/components/i18n/useComponents";
import { cn } from "@/lib/utils";
import Sidebar from "./Sidebar";
import { DescriptionPanel } from "../Description/DescriptionPanel";

const NAV_SPACE = 280;
const INFO_SPACE = 576;

export default function DesktopShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [navOpen, setNavOpen] = useState(true);
  const [infoOpen, setInfoOpen] = useState(false);
  const pathname = useLocalPath();
  const isPreview = pathname.startsWith("/components/");

  // ?record hides the floating controls so a demo can be screen recorded clean
  useEffect(() => {
    if (!isPreview || !new URLSearchParams(window.location.search).has("record")) return;
    document.documentElement.dataset.record = "";
    return () => {
      delete document.documentElement.dataset.record;
    };
  }, [isPreview, pathname]);

  return (
    <div className="relative h-full">
      <Sidebar open={navOpen} setOpen={setNavOpen} />
      {isPreview && <DescriptionPanel open={infoOpen} setOpen={setInfoOpen} />}

      <motion.div
        initial={false}
        animate={{
          paddingLeft: navOpen ? NAV_SPACE : 0,
          paddingRight: infoOpen && isPreview ? INFO_SPACE : 0,
        }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="h-full"
      >
        <div
          key={pathname}
          className={cn(
            "relative z-0 h-full rounded-[45px] p-4 [corner-shape:squircle]",
            isPreview
              ? "overflow-clip bg-card"
              : "overflow-x-hidden overflow-y-auto overscroll-contain border border-border bg-background",
          )}
        >
          {children}
        </div>
      </motion.div>
    </div>
  );
}
