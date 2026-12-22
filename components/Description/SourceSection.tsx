"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import SourceBrowser from "./SourceBrowser";
import { useI18n } from "@/components/i18n/I18nProvider";

export default function SourceSection({ registry }: { registry: string }) {
  const { m } = useI18n();
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex items-center justify-between gap-3 text-left"
      >
        <span className="text-sm font-medium">
          {open ? m.docs.hideSource : m.docs.viewSource}
        </span>
        <motion.span
          initial={false}
          animate={{ rotate: open ? 180 : 0 }}
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 30 }}
          className="text-foreground/60"
        >
          <ChevronDown className="h-5 w-5" />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.25, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <SourceBrowser registry={registry} className="mt-4 max-h-[70svh]" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
