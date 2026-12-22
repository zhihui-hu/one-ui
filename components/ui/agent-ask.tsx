"use client";

import { useState, type ComponentProps } from "react";
import { ArrowRight, Check, LockKeyhole, Plug, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export type AgentRequest = {
  id: string;
  service: string;
  reason: string;
  scope: string;
};

export type AgentAskProps = Omit<ComponentProps<"div">, "children" | "lang"> & {
  lang?: "zh" | "en";
  requests?: AgentRequest[];
  onRespond?: (id: string, allow: boolean) => void;
};

const button = "inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring motion-safe:transition-colors";

export function AgentAsk({
  lang = "en",
  requests,
  onRespond,
  className,
  ...props
}: AgentAskProps) {
  const zh = lang === "zh";
  const queue = requests ?? [
    {
      id: "calendar",
      service: zh ? "团队日历" : "Team calendar",
      reason: zh ? "查找下周所有成员都能参加的 30 分钟评审时段。" : "Find a 30-minute slot next week when the whole team can join a review.",
      scope: zh ? "仅读取空闲时间，不读取事件内容" : "Read availability only, excluding event details",
    },
    {
      id: "drive",
      service: zh ? "项目文档" : "Project files",
      reason: zh ? "从本周的会议记录中整理待讨论的事项。" : "Collect open questions from this week’s meeting notes.",
      scope: zh ? "只读访问「评审」文件夹" : "Read only the Review folder",
    },
    {
      id: "tasks",
      service: zh ? "项目看板" : "Task board",
      reason: zh ? "将未完成的任务添加到评审议程。" : "Add unfinished tasks to the review agenda.",
      scope: zh ? "只读访问当前项目的任务" : "Read tasks in this project only",
    },
  ];
  const [answered, setAnswered] = useState<string[]>([]);
  const controlled = requests !== undefined && !!onRespond;
  const pending = controlled ? queue : queue.filter((item) => !answered.includes(item.id));
  const [current, ...rest] = pending;
  const respond = (allow: boolean) => {
    if (!current) return;
    if (!controlled) setAnswered((prev) => [...prev, current.id]);
    onRespond?.(current.id, allow);
  };

  return (
    <div
      {...props}
      lang={lang}
      data-slot="agent-ask"
      className={cn("w-full max-w-md rounded-3xl border border-border bg-background p-4 text-foreground shadow-sm dark:bg-neutral-900", className)}
    >
      <div className="mb-4 flex items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Plug aria-hidden className="size-4 text-primary" />
          {zh ? "访问请求" : "Access requests"}
        </span>
        <span className="rounded-full bg-muted px-2 py-0.5 font-mono tabular-nums">{pending.length}</span>
      </div>
      {current ? (
        <>
          <div aria-live="polite" aria-atomic="true" className="[overflow-wrap:anywhere]">
            <p className="text-base font-semibold">{zh ? "允许访问" + current.service + "？" : "Allow access to " + current.service + "?"}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{current.reason}</p>
            <p className="mt-3 flex items-start gap-2 rounded-xl bg-muted p-3 text-xs leading-relaxed">
              <LockKeyhole aria-hidden className="mt-0.5 size-3.5 shrink-0" />
              {current.scope}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <button type="button" className={cn(button, "hover:bg-muted")} onClick={() => respond(false)}>
              {zh ? "拒绝" : "Decline"}
            </button>
            <button type="button" className={cn(button, "bg-primary text-primary-foreground hover:bg-primary/90")} onClick={() => respond(true)}>
              {zh ? "允许本次访问" : "Allow once"}
              <ArrowRight aria-hidden className="size-3.5" />
            </button>
          </div>
          {rest.length > 0 && (
            <div className="mt-4 flex items-center gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
              <span className="shrink-0">{zh ? "接下来" : "Up next"}</span>
              <span className="truncate font-medium text-foreground">{rest[0].service}</span>
              {rest.length > 1 && <span className="ml-auto font-mono">+{rest.length - 1}</span>}
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 py-3">
          <Check aria-hidden className="size-6 text-emerald-600" />
          <p role="status" className="text-sm">{zh ? "暂无待处理请求" : "No outstanding requests"}</p>
          {!requests && !onRespond && (
            <button type="button" className={cn(button, "bg-muted hover:bg-foreground/10")} onClick={() => setAnswered([])}>
              <RotateCcw aria-hidden className="size-3.5" />
              {zh ? "重新体验" : "Try again"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default AgentAsk;
