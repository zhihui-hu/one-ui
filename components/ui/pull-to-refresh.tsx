"use client";

import { useRef, useState, type ComponentProps } from "react";
import { ArrowDown } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export type PullToRefreshProps = Omit<ComponentProps<"div">, "lang"> & {
  onRefresh: () => void | Promise<void>;
  threshold?: number;
  lang?: "en" | "zh";
};

export function PullToRefresh({
  onRefresh, threshold = 64, lang = "en", children, className, onScroll, ...props
}: PullToRefreshProps) {
  const [distance, setDistance] = useState(0);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const start = useRef<{ x: number; y: number } | null>(null);
  const pending = useRef(false);
  const zh = lang === "zh";
  const limit = Math.max(20, threshold);
  const ready = distance >= limit;
  const reset = () => { start.current = null; setDistance(0); };
  const refresh = async () => {
    if (pending.current) return;
    pending.current = true;
    reset();
    setBusy(true);
    setFailed(false);
    try {
      await onRefresh();
    } catch {
      setFailed(true);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  };
  const message = busy ? (zh ? "刷新中" : "Refreshing")
    : ready ? (zh ? "松开刷新" : "Release to refresh")
    : failed ? (zh ? "刷新失败，点击重试" : "Couldn’t refresh, try again")
    : (zh ? "下拉或点击刷新" : "Pull or click to refresh");

  return (
    <div {...props} lang={lang} data-slot="pull-to-refresh" onScroll={(event) => {
      setAtTop(event.currentTarget.scrollTop <= 0);
      onScroll?.(event);
    }}
      className={cn("w-full overflow-hidden text-foreground", className)}>
      <div className={cn("overscroll-contain", atTop && "cursor-grab touch-pan-x touch-pinch-zoom select-none active:cursor-grabbing")}
        onPointerDown={(event) => {
          if (busy || event.button !== 0 || !event.isPrimary) return;
          const parent = event.currentTarget.parentElement;
          if (parent && parent.scrollTop > 0) return;
          if ((event.target as Element).closest("a,button,input,textarea,select,[contenteditable]")) return;
          start.current = { x: event.clientX, y: event.clientY };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (!start.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
          const dy = event.clientY - start.current.y;
          if (dy < -4 || Math.abs(event.clientX - start.current.x) > Math.max(12, Math.abs(dy))) return reset();
          setDistance(Math.min(limit * 1.25, Math.max(0, dy * 0.7)));
        }}
        onPointerUp={(event) => {
          if (!start.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
          if (ready) void refresh();
          else reset();
        }}
        onLostPointerCapture={reset}>
        <div className={cn("flex items-end justify-center pb-1", !distance && "motion-safe:transition-[height]")}
          style={{ height: 44 + (busy ? 12 : distance) }}>
          <button type="button" disabled={busy} onClick={() => void refresh()}
            className={cn("inline-flex min-h-8 cursor-pointer items-center gap-2 rounded-full bg-muted px-3 text-xs font-medium focus-visible:outline-ring disabled:cursor-default",
              ready && "bg-primary/10 text-primary", failed && "text-destructive")}>
            {busy ? <Spinner aria-hidden className="size-3.5" /> :
              <ArrowDown aria-hidden className={cn("size-3.5 motion-safe:transition-transform", ready && "rotate-180")} />}
            <span role="status">{message}</span>
          </button>
        </div>
        <div aria-busy={busy}>{children}</div>
      </div>
    </div>
  );
}
