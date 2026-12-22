"use client";

import { useId, useState, type ComponentProps } from "react";
import { Activity, Check, ChevronDown, Circle, CircleAlert, LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export type TraceStep = {
  id: string;
  label: string;
  detail: string;
  status: "pending" | "running" | "done" | "error";
  duration?: string;
};

export type AgentTraceProps = Omit<ComponentProps<"div">, "children" | "lang"> & {
  lang?: "zh" | "en";
  steps?: TraceStep[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

const icons = { done: Check, running: LoaderCircle, pending: Circle, error: CircleAlert };

export function AgentTrace({
  lang = "en",
  steps,
  open,
  defaultOpen = true,
  onOpenChange,
  className,
  ...props
}: AgentTraceProps) {
  const zh = lang === "zh";
  const entries: TraceStep[] = steps ?? [
    { id: "find", label: zh ? "查找发布记录" : "Search release notes", detail: zh ? "找到 6 个相关版本。" : "Found 6 matching releases.", status: "done", duration: "0.8s" },
    { id: "check", label: zh ? "比对版本差异" : "Compare versions", detail: zh ? "从 24 项更新中提取了 3 项变更。" : "Identified 3 changes across 24 updates.", status: "done", duration: "1.2s" },
    { id: "write", label: zh ? "整理升级指南" : "Prepare upgrade notes", detail: zh ? "正在为每项变更添加迁移示例。" : "Adding a migration example to each change.", status: "running" },
  ];
  const labels = zh
    ? { pending: "待执行", running: "执行中", done: "已完成", error: "出错" }
    : { pending: "Queued", running: "Running", done: "Completed", error: "Failed" };
  const panelId = useId();
  const [local, setLocal] = useState(defaultOpen);
  const expanded = open ?? local;
  const finished = entries.filter((entry) => entry.status === "done").length;
  const state = entries.some((entry) => entry.status === "error") ? "error"
    : entries.some((entry) => entry.status === "running") ? "running"
    : finished === entries.length && finished > 0 ? "done" : "pending";

  return (
    <div
      {...props}
      lang={lang}
      data-slot="agent-trace"
      className={cn("w-full max-w-lg rounded-3xl border border-border bg-background text-foreground shadow-xs dark:bg-neutral-900", className)}
    >
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => {
          if (open === undefined) setLocal(!expanded);
          onOpenChange?.(!expanded);
        }}
        className="flex w-full cursor-pointer items-center gap-2.5 rounded-3xl px-4 py-3 text-sm hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-ring motion-safe:transition-colors"
      >
        <Activity aria-hidden className="size-4 shrink-0 text-primary" />
        <span className="min-w-0 text-left font-medium">{zh ? "执行记录" : "Agent activity"}</span>
        <span aria-live="polite" className="ml-auto text-xs text-muted-foreground">
          {labels[state]}
          <span className="ml-2 font-mono tabular-nums">{finished}/{entries.length}</span>
        </span>
        <ChevronDown aria-hidden className={cn("size-4 shrink-0 text-muted-foreground motion-safe:transition-transform", expanded && "rotate-180")} />
      </button>
      <div
        id={panelId}
        aria-hidden={!expanded}
        className={cn(
          "grid motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-200",
          expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <ol className="px-4 pt-2 pb-4">
            {entries.map((entry) => {
              const Icon = icons[entry.status];
              return (
                <li
                  key={entry.id}
                  className="relative flex items-start gap-3 pb-4 last:pb-0 not-last:before:absolute not-last:before:top-6 not-last:before:bottom-1 not-last:before:left-2.5 not-last:before:w-px not-last:before:bg-border"
                >
                  <span className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-full",
                    entry.status === "done" && "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
                    entry.status === "running" && "bg-accent text-accent-foreground",
                    entry.status === "pending" && "text-muted-foreground",
                    entry.status === "error" && "bg-destructive/10 text-destructive",
                  )}>
                    <Icon aria-hidden className={cn("size-3.5", entry.status === "running" && "motion-safe:animate-spin")} />
                  </span>
                  <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-medium">
                        {entry.label}
                        <span className="sr-only">{labels[entry.status]}</span>
                      </span>
                      <span className="shrink-0 font-mono text-xs text-muted-foreground">{entry.duration}</span>
                    </div>
                    {entry.detail && <p className="mt-1 text-xs leading-relaxed whitespace-pre-wrap text-muted-foreground">{entry.detail}</p>}
                  </div>
                </li>
              );
            })}
            {!entries.length && <li className="text-sm text-muted-foreground">{zh ? "暂无执行记录" : "No activity yet"}</li>}
          </ol>
        </div>
      </div>
    </div>
  );
}

export default AgentTrace;
