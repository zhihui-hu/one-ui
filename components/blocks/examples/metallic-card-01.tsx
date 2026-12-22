"use client";

import { useState } from "react";
import { RotateCw, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { TiltCard } from "@/components/ui/tilt-card";
import { playSound } from "@/lib/sounds";

const SPRING = { type: "spring", stiffness: 320, damping: 28, mass: 0.9 } as const;

export default function MetallicCardBlock({ isZh = false }: { isZh?: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const [flipped, setFlipped] = useState(false);

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={reduced ? { duration: 0 } : SPRING}
      className="mx-auto flex w-full max-w-md flex-col items-center py-4"
    >
      <TiltCard
        aria-label={isZh ? "翻转金属卡片" : "Flip metallic card"}
        className="max-w-[320px] shadow-lg"
        flipped={flipped}
        onFlippedChange={setFlipped}
        front={
          <div className="absolute inset-0 flex flex-col justify-between overflow-hidden bg-card p-5 text-card-foreground shadow-[inset_0_0_0_1px_hsl(var(--border))]">
            <div className="relative z-10 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase">
                <Sparkles className="size-3.5 text-primary" />
                One UI Pass
              </span>
              <span className="rounded-full bg-primary/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
                PRO
              </span>
            </div>

            <div className="relative z-10 flex items-end justify-between">
              <div>
                <div className="font-mono text-sm font-semibold tracking-[0.18em]">4820 •••• •••• 9042</div>
                <div className="mt-1 text-[11px] font-medium text-muted-foreground">
                  {isZh ? "成员编号 · #0128" : "MEMBER · #0128"}
                </div>
              </div>
              <div className="h-7 w-9 rounded-md border border-border bg-muted" />
            </div>
          </div>
        }
        back={
          <div className="absolute inset-0 flex flex-col justify-between overflow-hidden bg-foreground p-5 text-background shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]">
            <div className="-mx-5 mt-2 h-8 bg-background/15" />
            <div className="flex items-end justify-between">
              <div>
                <div className="text-[10px] tracking-widest uppercase opacity-60">
                  {isZh ? "安全码" : "SECURITY CODE"}
                </div>
                <div className="mt-0.5 font-mono text-sm font-semibold tracking-widest">842</div>
              </div>
              <span className="text-[11px] opacity-65">ui.huzhihui.com</span>
            </div>
          </div>
        }
      />
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => {
          playSound("glint", { volume: 0.65 });
          setFlipped(!flipped);
        }}
        className="mt-5 rounded-full text-xs"
      >
        <RotateCw className="size-3.5" />
        {isZh ? "移动鼠标倾斜 · 点击翻转" : "Hover to tilt · Click to flip"}
      </Button>
    </motion.div>
  );
}
