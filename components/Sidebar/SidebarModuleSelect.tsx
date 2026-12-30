"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AudioLines,
  BookOpen,
  Check,
  ChevronDown,
  LayoutGrid,
  LayoutTemplate,
  Shapes,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { secondaryButtonBackground } from "@/components/ui/button";
import type { DocsModule } from "@/lib/catalog-modules";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

const spring = { type: "spring", stiffness: 480, damping: 32 } as const;

const MODULE_ICONS: Record<DocsModule, LucideIcon> = {
  docs: BookOpen,
  components: LayoutGrid,
  blocks: LayoutTemplate,
  icons: Shapes,
  sounds: AudioLines,
  effects: Sparkles,
};

const MODULES: readonly DocsModule[] = [
  "docs",
  "components",
  "blocks",
  "icons",
  "sounds",
  "effects",
];

export default function SidebarModuleSelect({
  value,
  onValueChange,
  className,
}: {
  value: DocsModule;
  onValueChange: (next: DocsModule) => void;
  className?: string;
}) {
  const { m, lang } = useI18n();
  const isZh = lang === "zh";
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<DocsModule | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const menuId = useId();

  const labels: Record<DocsModule, string> = {
    docs: m.common.nav.docs,
    components: m.common.nav.components,
    blocks: m.common.nav.blocks,
    icons: m.common.nav.icons,
    sounds: m.common.nav.sounds,
    effects: m.common.nav.effects,
  };

  const ActiveIcon = MODULE_ICONS[value];

  const closeMenu = (playCloseSound = false) => {
    setOpen(false);
    setHovered(null);
    if (playCloseSound) playSound("close", { volume: 0.45 });
  };

  useEffect(() => {
    if (!open) return;
    itemRefs.current[MODULES.indexOf(value)]?.focus();

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        closeMenu(true);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      closeMenu(true);
      triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, value]);

  const toggleOpen = () => {
    if (open) {
      closeMenu(true);
    } else {
      playSound("pop", { volume: 0.55 });
      setHovered(value);
      setOpen(true);
    }
  };

  const select = (next: DocsModule) => {
    closeMenu(false);
    triggerRef.current?.focus();
    if (next === value) {
      playSound("softTap", { volume: 0.4 });
      return;
    }
    playSound("tab", { volume: 0.65 });
    onValueChange(next);
  };

  const onMenuKeyDown = (event: React.KeyboardEvent) => {
    const items = itemRefs.current.filter(Boolean) as HTMLButtonElement[];
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    const move = (to: number) => {
      event.preventDefault();
      const targetIndex = (to + items.length) % items.length;
      setHovered(MODULES[targetIndex]);
      items[targetIndex]?.focus();
    };
    if (event.key === "ArrowDown") move(index + 1);
    else if (event.key === "ArrowUp") move(index - 1);
    else if (event.key === "Home") move(0);
    else if (event.key === "End") move(items.length - 1);
    else if (event.key === "Tab") closeMenu(false);
  };

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={toggleOpen}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            if (!open) {
              playSound("pop", { volume: 0.55 });
              setHovered(value);
              setOpen(true);
            }
          }
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`${isZh ? "切换模块" : "Switch module"}: ${labels[value]}`}
        className={cn(
          "nav-text flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-sidebar-accent/70 px-2.5 font-medium text-sidebar-foreground hover:bg-sidebar-accent focus-visible:outline-2 focus-visible:outline-sidebar-ring motion-safe:transition-[color,background-color,transform] motion-safe:active:scale-[0.97]",
          open && "bg-sidebar-accent",
          className,
        )}
      >
        <span className="relative flex size-3.5 shrink-0 items-center justify-center">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={value}
              initial={reduceMotion ? false : { opacity: 0, scale: 0.65, rotate: -12 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, scale: 0.65, rotate: 12 }}
              transition={reduceMotion ? { duration: 0 } : spring}
              className="flex items-center justify-center"
            >
              <ActiveIcon aria-hidden className="size-3.5 text-sidebar-primary" strokeWidth={2} />
            </motion.span>
          </AnimatePresence>
        </span>
        <span className="whitespace-nowrap">{labels[value]}</span>
        <ChevronDown
          aria-hidden
          className={cn(
            "size-3 shrink-0 opacity-60 transition-transform duration-200 motion-reduce:transition-none",
            open && "rotate-180",
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={menuId}
            role="menu"
            aria-label={isZh ? "切换模块" : "Switch module"}
            onKeyDown={onMenuKeyDown}
            onPointerLeave={() => setHovered(null)}
            initial={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.94, y: -6 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.95, y: -4 }
            }
            transition={reduceMotion ? { duration: 0.1 } : spring}
            className={cn(
              secondaryButtonBackground,
              "absolute top-full left-0 z-50 mt-1.5 flex min-w-44 origin-top-left flex-col gap-0.5 rounded-2xl border border-border/70 p-1 shadow-lg",
            )}
          >
            {MODULES.map((mod, index) => {
              const Icon = MODULE_ICONS[mod];
              const selected = mod === value;
              const activeBg = hovered === mod;

              return (
                <button
                  key={mod}
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onPointerEnter={() => setHovered(mod)}
                  onFocus={() => setHovered(mod)}
                  onClick={() => select(mod)}
                  className={cn(
                    "relative flex h-9 cursor-pointer items-center gap-2 rounded-xl px-2.5 text-left text-sm outline-none motion-safe:transition-colors",
                    selected
                      ? "font-medium text-foreground"
                      : "text-foreground/75 hover:text-foreground",
                  )}
                >
                  {activeBg && (
                    <motion.span
                      aria-hidden
                      layoutId={reduceMotion ? undefined : `${menuId}-hover`}
                      transition={reduceMotion ? { duration: 0 } : spring}
                      className="pointer-events-none absolute inset-0 rounded-xl bg-muted"
                    />
                  )}
                  <Icon
                    aria-hidden
                    className={cn(
                      "relative size-4 shrink-0",
                      selected ? "text-sidebar-primary" : "text-muted-foreground",
                    )}
                    strokeWidth={1.8}
                  />
                  <span className="relative flex-1 whitespace-nowrap">
                    {labels[mod]}
                  </span>
                  {selected && (
                    <motion.span
                      initial={reduceMotion ? false : { scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={reduceMotion ? { duration: 0 } : spring}
                      className="relative flex items-center"
                    >
                      <Check aria-hidden className="size-3.5 text-sidebar-primary" />
                    </motion.span>
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
