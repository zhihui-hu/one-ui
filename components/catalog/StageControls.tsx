"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const STAGE_TOOL_BTN_CLASS =
  "grid size-9 cursor-pointer place-items-center rounded-full border border-black/[0.07] bg-white/88 text-foreground shadow-xs backdrop-blur-xl transition-transform hover:scale-95 active:scale-90 dark:border-white/[0.1] dark:bg-[#1e1e21]/90";

export const STAGE_SURFACE_CARD_CLASS =
  "rounded-[24px] bg-background p-6 shadow-2xs ring-1 ring-black/[0.04] dark:bg-[#1a1a1d] dark:ring-white/[0.08]";

export function StageToolButton({
  active = false,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & { active?: boolean }) {
  return (
    <button
      type={type}
      className={cn(
        STAGE_TOOL_BTN_CLASS,
        active &&
          "border-transparent bg-foreground text-background dark:bg-foreground",
        className,
      )}
      {...props}
    />
  );
}
