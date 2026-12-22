"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { CodeXml, Maximize, Minimize, X } from "lucide-react";
import { useActiveComponent } from "@/components/i18n/useComponents";
import type { ComponentItem } from "@/lib/components";
import { cn } from "@/lib/utils";
import CodeDrawer from "./CodeDrawer";
import DescriptionContent from "./DescriptionContent";
import InstallBar from "./InstallBar";
import Tooltip from "../Tooltip";
import { useI18n } from "@/components/i18n/I18nProvider";
import { playSound } from "@/lib/sounds";

const PANEL_SHIFT = 600;

export type DescriptionPanelProps = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  hoverReveal?: boolean;
  revealed?: boolean;
};

export function DescriptionPanel(props: DescriptionPanelProps) {
  const item = useActiveComponent();
  return (
    <PreviewPanel {...props} item={item}>
      <DescriptionContent item={item} className="p-8 pt-60" />
    </PreviewPanel>
  );
}

type PreviewPanelProps = DescriptionPanelProps & {
  item?: Pick<ComponentItem, "name" | "href" | "registry">;
  children: React.ReactNode;
  code?: React.ReactNode;
  action?: React.ReactNode;
};

export function PreviewPanel({
  open,
  setOpen,
  hoverReveal = false,
  revealed = false,
  item,
  children,
  code,
  action,
}: PreviewPanelProps) {
  const { m } = useI18n();
  const [codeOpen, setCodeOpen] = useState(false);
  const [chromeHovered, setChromeHovered] = useState(false);
  const showCode = open && codeOpen;
  const chromeVisible = !hoverReveal || open || revealed || chromeHovered;

  const toggleCode = () => {
    if (showCode) {
      playSound("close", { volume: 0.65 });
      setCodeOpen(false);
    } else {
      playSound("pop", { volume: 0.7 });
      setOpen(true);
      setCodeOpen(true);
    }
  };

  return (
    <div className="pointer-events-none absolute right-0 top-0 z-40 h-full">
      <div
        data-chrome
        onMouseEnter={() => setChromeHovered(true)}
        onMouseLeave={() => setChromeHovered(false)}
        className={cn(
          "pointer-events-auto absolute right-4 top-4 z-50 flex h-10 items-center rounded-2xl border border-black/[0.07] bg-white/92 p-1 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08),inset_0_0.5px_0_rgba(255,255,255,0.85)] backdrop-blur-xl transition-all duration-200 ease-out focus-within:translate-y-0 focus-within:opacity-100 dark:border-white/[0.1] dark:bg-[#1e1e21]/92 dark:shadow-[0_6px_20px_-4px_rgba(0,0,0,0.55),inset_0_0.5px_0_rgba(255,255,255,0.08)]",
          chromeVisible
            ? "translate-y-0 opacity-100"
            : "-translate-y-1.5 opacity-0",
        )}
      >
        {item?.registry && (
          <>
            <InstallBar key={item.href} item={item} />
            <span aria-hidden className="mx-1 h-4 w-px bg-foreground/12" />
          </>
        )}

        <div className="flex items-center gap-0.5">
          <Tooltip
            label={open ? m.docs.closeDescription : m.docs.openDescription}
          >
            <button
              type="button"
              onClick={() => {
                playSound(open ? "close" : "pop", { volume: 0.65 });
                setOpen((v) => !v);
              }}
              aria-expanded={open}
              aria-label={
                open ? m.docs.closeDescription : m.docs.openDescription
              }
              className="grid size-7.5 cursor-pointer place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-black/[0.06] hover:text-foreground dark:hover:bg-white/[0.1]"
            >
              {open ? (
                <Maximize className="size-4" />
              ) : (
                <Minimize className="size-4" />
              )}
            </button>
          </Tooltip>

          {item?.registry && (
            <Tooltip label={showCode ? m.docs.hideCode : m.docs.getCode}>
              <button
                type="button"
                onClick={toggleCode}
                aria-expanded={showCode}
                aria-label={showCode ? m.docs.hideCode : m.docs.getCode}
                className="grid size-7.5 cursor-pointer place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-black/[0.06] hover:text-foreground dark:hover:bg-white/[0.1]"
              >
                {showCode ? (
                  <X className="size-4" />
                ) : (
                  <CodeXml className="size-4" />
                )}
              </button>
            </Tooltip>
          )}

          {action}
        </div>
      </div>

      <motion.div
        initial={false}
        inert={!open}
        animate={{ x: open ? 0 : PANEL_SHIFT }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="pointer-events-auto relative flex h-full w-140 flex-col overflow-hidden rounded-2xl bg-background"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-12 bg-gradient-to-b from-background to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-12 bg-gradient-to-t from-background to-transparent" />

        <div className="no-scrollbar flex flex-1 flex-col overflow-y-auto" inert={showCode}>
          {children}
        </div>

        <CodeDrawer
          open={showCode}
          onClose={() => setCodeOpen(false)}
          item={item}
        >
          {code}
        </CodeDrawer>
      </motion.div>
    </div>
  );
}
