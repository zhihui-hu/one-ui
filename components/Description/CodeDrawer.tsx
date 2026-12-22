"use client";

import { motion, useDragControls, useReducedMotion } from "motion/react";
import type { ComponentItem } from "@/lib/components";
import SourceBrowser from "./SourceBrowser";
import { useI18n } from "@/components/i18n/I18nProvider";

type CodeDrawerProps = {
  open: boolean;
  onClose: () => void;
  item?: Pick<ComponentItem, "name" | "registry">;
  children?: React.ReactNode;
};

export default function CodeDrawer({ open, onClose, item, children }: CodeDrawerProps) {
  const { m } = useI18n();
  const dragControls = useDragControls();
  const reduced = useReducedMotion();
  return (
    <motion.div
      inert={!open}
      drag="y"
      dragListener={false}
      dragControls={dragControls}
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0, bottom: 0.4 }}
      onDragEnd={(_, info) => {
        if (info.offset.y > 120) onClose();
      }}
      initial={false}
      animate={{ y: open ? "0%" : "110%" }}
      transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 30 }}
      className="absolute inset-x-0 bottom-0 z-10 flex h-full flex-col rounded-2xl  bg-card shadow-2xl shadow-black/30"
    >
      <div
        onPointerDown={(event) => dragControls.start(event)}
        className="shrink-0 cursor-grab touch-none px-4 pb-2 pt-3 active:cursor-grabbing"
      >
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-foreground/25" />
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">
            {item?.name ?? m.docs.code}
          </span>
        </div>
      </div>

      {open && (children ?? (item?.registry && (
        <SourceBrowser key={item.registry} registry={item.registry} className="mx-4 mb-4 min-h-0 flex-1" />
      )))}
    </motion.div>
  );
}
