"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import BlockPanel from "@/components/blocks/BlockPanel";
import { useLocalPath } from "@/components/i18n/useComponents";
import { BLOCKS } from "@/lib/blocks";
import { useMediaQuery } from "@/lib/use-media-query";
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
  const [blockOpen, setBlockOpen] = useState(false);
  const [stageHovered, setStageHovered] = useState(false);
  const pathname = useLocalPath();
  const block = BLOCKS.find((entry) => entry.href === pathname);
  const isPreview = !!block || pathname.startsWith("/components/");
  const canSplit = useMediaQuery(navOpen ? "(min-width: 82rem)" : "(min-width: 64rem)");
  const overlay = !!block && blockOpen && !canSplit;
  const reservePanel = block ? blockOpen && canSplit : isPreview && infoOpen;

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
      {block ? (
        <BlockPanel
          key={block.id}
          block={block}
          panel={{
            open: blockOpen,
            setOpen: setBlockOpen,
            hoverReveal: true,
            revealed: stageHovered,
          }}
        />
      ) : isPreview && (
        <DescriptionPanel open={infoOpen} setOpen={setInfoOpen} />
      )}

      <motion.div
        initial={false}
        animate={{
          paddingLeft: navOpen ? NAV_SPACE : 0,
          paddingRight: reservePanel ? INFO_SPACE : 0,
        }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="h-full"
      >
        <div
          key={pathname}
          inert={overlay}
          onMouseEnter={() => setStageHovered(true)}
          onMouseLeave={() => setStageHovered(false)}
          className={cn(
            "relative z-0 h-full rounded-[45px] p-4 [corner-shape:squircle]",
            isPreview
              ? "overflow-clip bg-card"
              : "overflow-x-hidden overflow-y-auto overscroll-contain border border-border bg-background",
          )}
        >
          {children}
        </div>
        {overlay && (
          <div
            aria-hidden
            className="absolute inset-0 z-10 rounded-[45px] bg-black/10"
            onClick={() => setBlockOpen(false)}
          />
        )}
      </motion.div>
    </div>
  );
}
