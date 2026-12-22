"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { Check, Copy, TriangleAlert } from "lucide-react";
import { useClipboard } from "@/lib/use-clipboard";
import { cn } from "@/lib/utils";

export type CopyFieldProps = Omit<ComponentProps<"div">, "lang"> & {
  value: string;
  children?: ReactNode;
  disabled?: boolean;
  lang?: "en" | "zh";
};

export function CopyField({ value, children, disabled, lang = "en", className, ...props }: CopyFieldProps) {
  const { copied, copy } = useClipboard();
  const [failed, setFailed] = useState(false);
  const zh = lang === "zh";
  const label = failed ? (zh ? "复制失败，点击重试" : "Copy failed, retry") :
    copied ? (zh ? "已复制" : "Copied") : (zh ? "复制" : "Copy");
  const Icon = failed ? TriangleAlert : copied ? Check : Copy;
  return (
    <div {...props} data-slot="copy-field" data-copied={copied} lang={lang}
      className={cn("flex w-full min-w-0 items-center gap-1 rounded-2xl border border-border bg-background py-1 pr-1 pl-3 text-sm text-foreground shadow-xs", className)}>
      <div className={cn("min-w-0 flex-1 truncate font-mono select-all motion-safe:transition-colors", copied && "text-emerald-600 dark:text-emerald-400")}>{children ?? value}</div>
      <button type="button" disabled={disabled || !value} title={label} aria-label={label}
        onClick={async () => { setFailed(!(await copy(value))); }}
        className={cn("grid size-9 shrink-0 cursor-pointer place-content-center rounded-xl hover:bg-muted focus-visible:outline-ring disabled:cursor-default disabled:opacity-40 motion-safe:transition-transform motion-safe:active:scale-90",
          failed ? "text-destructive" : copied ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "text-muted-foreground")}>
        <Icon aria-hidden className="size-4" />
      </button>
      <span className="sr-only" role="status">{failed || copied ? label : ""}</span>
    </div>
  );
}
