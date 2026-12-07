"use client";

import { motion } from "motion/react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import SidebarNav from "./SidebarNav";
import SidebarHeader from "./SidebarHeader";
import SidebarPreferences from "./SidebarPreferences";
import SidebarScroll from "./SidebarScroll";
import { useI18n } from "@/components/i18n/I18nProvider";

const PANEL_SHIFT = 304;

const Sidebar = ({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  const { m } = useI18n();
  return (
    <div className="pointer-events-none absolute left-0 top-0 z-40 h-full">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? m.common.sidebar.close : m.common.sidebar.open}
        aria-expanded={open}
        data-chrome
        className="pointer-events-auto absolute top-4 left-4 z-50 grid size-9 cursor-pointer place-items-center rounded-xl border border-sidebar-border bg-sidebar text-sidebar-foreground hover:bg-sidebar-accent focus-visible:outline-2 focus-visible:outline-sidebar-ring"
      >
        {open ? (
          <PanelLeftClose aria-hidden className="size-4" />
        ) : (
          <PanelLeftOpen aria-hidden className="size-4" />
        )}
      </button>

      <motion.div
        initial={false}
        animate={{ x: open ? 0 : -PANEL_SHIFT }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        inert={!open}
        className="pointer-events-auto flex h-full w-68 flex-col rounded-[23px] border border-sidebar-border bg-sidebar p-3 text-sidebar-foreground [corner-shape:round]"
      >
        <SidebarHeader />
        <SidebarScroll className="mt-3 min-h-0 flex-1">
          <SidebarNav />
        </SidebarScroll>
        <SidebarPreferences />
      </motion.div>
    </div>
  );
};

export default Sidebar;
