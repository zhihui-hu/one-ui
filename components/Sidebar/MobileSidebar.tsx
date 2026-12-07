"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import SidebarNav from "./SidebarNav";
import SidebarHeader from "./SidebarHeader";
import SidebarPreferences from "./SidebarPreferences";
import SidebarScroll from "./SidebarScroll";
import { useI18n } from "@/components/i18n/I18nProvider";
import { cn } from "@/lib/utils";

export default function MobileSidebar() {
  const [open, setOpen] = useState(false);
  const { m } = useI18n();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? m.common.sidebar.close : m.common.sidebar.open}
        aria-expanded={open}
        className={cn(
          "left-4 top-4 z-60 grid size-9 cursor-pointer place-items-center rounded-xl border border-sidebar-border bg-sidebar text-sidebar-foreground hover:bg-sidebar-accent focus-visible:outline-2 focus-visible:outline-sidebar-ring",
          open ? "fixed" : "absolute",
        )}
      >
        {open ? (
          <PanelLeftClose aria-hidden className="size-4" />
        ) : (
          <PanelLeftOpen aria-hidden className="size-4" />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-50 touch-none bg-black/50 backdrop-blur-sm"
            />

            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="fixed inset-y-0 left-0 z-50 flex w-68 max-w-full flex-col rounded-r-3xl border-r border-sidebar-border bg-sidebar p-3 text-sidebar-foreground"
            >
              <SidebarHeader onNavigate={() => setOpen(false)} />
              <SidebarScroll className="mt-3 min-h-0 flex-1">
                <SidebarNav onNavigate={() => setOpen(false)} />
              </SidebarScroll>
              <SidebarPreferences />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
