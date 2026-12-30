"use client";

import GravityLetters from "@/components/ui/gravity-letters";

export default function GravityLettersPage({ isZh = false }: { isZh?: boolean }) {
  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <GravityLetters
        color="currentColor"
        type="both"
        data-interactive
        className="h-[min(26rem,calc(100%-1.5rem))] w-full max-w-xl rounded-3xl border border-foreground/15 bg-background/60 dark:border-foreground/12"
      >
        <span className="pointer-events-none flex h-full items-center justify-center text-sm font-medium text-foreground/45">
          {isZh ? "在框内任意位置点击" : "Click anywhere in the box"}
        </span>
      </GravityLetters>
    </div>
  );
}
