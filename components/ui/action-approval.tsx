"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { Check, Clock3, RotateCcw, ShieldCheck, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ApprovalStatus = "pending" | "approved" | "declined" | "expired" | "failed";
export type ApprovalDecision = "approve" | "decline" | "retry";

export type ActionApprovalProps = Omit<ComponentProps<"div">, "children" | "lang"> & {
  lang?: "zh" | "en";
  heading?: string;
  description?: string;
  status?: ApprovalStatus;
  expiresAt?: number;
  onDecision?: (action: ApprovalDecision) => void;
  onExpire?: () => void;
};

const button = "inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-45 motion-safe:transition-colors";

export function ActionApproval({
  lang = "en",
  heading,
  description,
  status,
  expiresAt,
  onDecision,
  onExpire,
  className,
  ...props
}: ActionApprovalProps) {
  const zh = lang === "zh";
  const demo = !heading && !description && !status && !onDecision && !onExpire && expiresAt === undefined;
  const [local, setLocal] = useState<ApprovalStatus>("pending");
  const [clock, setClock] = useState<{ end: number; left: number }>();
  const [attempt, setAttempt] = useState(0);
  const expired = useRef<number | null>(null);
  const notify = useRef(onExpire);
  const current = status ?? local;

  useEffect(() => {
    notify.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (current !== "pending" || (!demo && expiresAt === undefined)) return;
    const end = expiresAt === undefined ? Date.now() + 60000 : Number.isFinite(expiresAt) ? expiresAt : 0;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const ms = end - Date.now();
      const left = Math.max(0, Math.ceil(ms / 1000));
      setClock({ end, left });
      if (left > 0) {
        timer = setTimeout(tick, Math.min(ms, 1000));
      } else if (expired.current !== end) {
        expired.current = end;
        notify.current?.();
      }
    };
    timer = setTimeout(tick, 0);
    return () => clearTimeout(timer);
  }, [attempt, current, demo, expiresAt]);

  const left = demo ? clock?.left ?? 60
    : expiresAt !== undefined && !Number.isFinite(expiresAt) ? 0
    : clock && expiresAt === clock.end ? clock.left : undefined;
  const state = current === "pending" && left === 0 ? "expired" : current;
  const labels = zh
    ? { pending: "等待确认", approved: "已批准", declined: "已拒绝", expired: "请求已过期", failed: "操作失败" }
    : { pending: "Awaiting approval", approved: "Approved", declined: "Declined", expired: "Request expired", failed: "Action failed" };

  const decide = (action: ApprovalDecision) => {
    if (action === "retry") {
      if (demo) {
        setClock(undefined);
        setAttempt((value) => value + 1);
      }
      setLocal("pending");
    } else {
      const deadline = expiresAt ?? (demo ? clock?.end : undefined);
      if (deadline !== undefined && Date.now() >= deadline) return;
      setLocal(action === "approve" ? "approved" : "declined");
    }
    onDecision?.(action);
  };

  return (
    <div
      {...props}
      lang={lang}
      data-slot="action-approval"
      data-status={state}
      className={cn("w-full max-w-md rounded-3xl border border-border bg-background p-5 text-foreground shadow-sm dark:bg-neutral-900", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span role="status" className={cn(
          "inline-flex items-center gap-1.5 font-medium",
          state === "pending" ? "text-accent-foreground" : state === "approved" ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground",
        )}>
          <ShieldCheck aria-hidden className="size-4" />
          {labels[state]}
        </span>
        {state === "pending" && left !== undefined && (
          <span role="timer" className={cn("inline-flex items-center gap-1 font-mono tabular-nums", left <= 10 ? "text-destructive" : "text-muted-foreground")}>
            <Clock3 aria-hidden className="size-3.5" />
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
          </span>
        )}
      </div>
      <p className="mt-4 text-base font-semibold [overflow-wrap:anywhere]">
        {heading ?? (zh ? "将周报发到项目频道？" : "Share the weekly report with the team?")}
      </p>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
        {description ?? (zh ? "项目频道的 12 位成员将看到摘要和 1 份附件。此授权仅限本次发送。" : "All 12 channel members will see the summary and one attachment. This approval applies once.")}
      </p>
      {state === "pending" ? (
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" disabled={!!status && !onDecision} className={cn(button, "bg-muted hover:bg-foreground/10")} onClick={() => decide("decline")}>
            <X aria-hidden className="size-4" />
            {zh ? "拒绝" : "Decline"}
          </button>
          <button type="button" disabled={!!status && !onDecision} className={cn(button, "bg-primary text-primary-foreground hover:bg-primary/90")} onClick={() => decide("approve")}>
            <Check aria-hidden className="size-4" />
            {zh ? "批准一次" : "Approve once"}
          </button>
        </div>
      ) : (demo || ((state === "expired" || state === "failed") && onDecision)) && (
        <div className="mt-5 flex justify-end">
          <button type="button" className={cn(button, "border border-border hover:bg-muted")} onClick={() => decide("retry")}>
            <RotateCcw aria-hidden className="size-3.5" />
            {demo ? (zh ? "重新体验" : "Try again") : (zh ? "重新请求" : "Request again")}
          </button>
        </div>
      )}
    </div>
  );
}

export default ActionApproval;
