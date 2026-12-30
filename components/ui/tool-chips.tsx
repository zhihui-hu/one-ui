"use client";

import { useId, useState, type ComponentProps } from "react";
import { Check, ChevronDown, CircleAlert, Terminal } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export type ToolCall = {
  id: string;
  label: string;
  status: "running" | "done" | "error";
  detail: string;
  duration?: string;
};

export type ToolChipsProps = Omit<ComponentProps<"div">, "children" | "lang"> & {
  lang?: "en" | "zh";
  tools?: ToolCall[];
  activeId?: string | null;
  onActiveChange?: (id: string | null) => void;
};

export function ToolChips({
  lang = "en",
  tools,
  activeId,
  onActiveChange,
  className,
  ...props
}: ToolChipsProps) {
  const zh = lang === "zh";
  const calls: ToolCall[] = tools ?? [
    { id: "read", label: zh ? "读取文件" : "Read file", status: "done", duration: "0.2s", detail: zh ? "notes.md · 读取 48 行" : "notes.md · Read 48 lines" },
    { id: "edit", label: zh ? "编辑文案" : "Edit copy", status: "done", duration: "1.1s", detail: zh ? "- 创建一份新的报告\n+ 新建报告" : "- Create a new report\n+ New report" },
    { id: "sync", label: zh ? "同步" : "Sync", status: "error", detail: zh ? "离线，修改已保存在本地。" : "Offline. Edits were saved locally." },
  ];
  const labels = zh
    ? { done: "已完成", running: "运行中", error: "失败" }
    : { done: "Completed", running: "Running", error: "Failed" };
  const [selected, setSelected] = useState<string | null>(tools ? null : "edit");
  const active = calls.find((call) => call.id === (activeId === undefined ? selected : activeId));
  const panelId = useId();

  return (
    <div
      {...props}
      lang={lang}
      data-slot="tool-chips"
      className={cn("w-full max-w-lg space-y-2.5 text-foreground", className)}
    >
      <div className="flex flex-wrap gap-1.5">
        {calls.map((call) => {
          const expanded = call === active;
          const Icon = call.status === "error" ? CircleAlert : call.status === "running" ? Spinner : Check;
          return (
            <button
              key={call.id}
              type="button"
              aria-expanded={expanded}
              aria-controls={expanded ? panelId : undefined}
              onClick={() => {
                const next = expanded ? null : call.id;
                if (activeId === undefined) setSelected(next);
                onActiveChange?.(next);
              }}
              className="flex min-h-8 max-w-full cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-2.5 text-xs font-medium shadow-xs hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring aria-expanded:border-primary/30 aria-expanded:bg-accent motion-safe:transition-colors dark:bg-neutral-900"
            >
              <Icon
                aria-hidden
                className={cn(
                  "size-3.5 shrink-0",
                  call.status === "running" && "text-primary",
                  call.status === "done" && "text-emerald-600 dark:text-emerald-400",
                  call.status === "error" && "text-destructive",
                )}
              />
              <span className="sr-only">{labels[call.status]}</span>
              <span className="truncate">{call.label}</span>
              <ChevronDown aria-hidden className={cn("size-3 shrink-0 text-muted-foreground motion-safe:transition-transform", expanded && "rotate-180")} />
            </button>
          );
        })}
      </div>
      {!calls.length && <p className="text-sm text-muted-foreground">{zh ? "暂无工具调用" : "No tool calls yet"}</p>}
      {active && (
        <div id={panelId} className="overflow-hidden rounded-2xl border border-border bg-background text-xs shadow-xs dark:bg-neutral-900">
          <div className="flex items-center gap-2 border-b border-border bg-muted/60 px-3 py-2 text-muted-foreground">
            <Terminal aria-hidden className="size-3.5 shrink-0" />
            <span className="truncate font-medium text-foreground">{active.label}</span>
            <span role="status" className="ml-auto shrink-0">{labels[active.status]}</span>
            {active.duration && <span className="shrink-0 font-mono">{active.duration}</span>}
          </div>
          <pre className="max-h-48 overflow-auto px-3 py-2.5 font-mono leading-5 whitespace-pre-wrap [overflow-wrap:anywhere]">
            {active.detail.split("\n").map((line, index) => (
              <span
                key={index}
                className={cn(
                  "block min-h-5",
                  line.startsWith("+") && "text-emerald-700 dark:text-emerald-400",
                  line.startsWith("-") && "text-red-600 dark:text-red-400",
                )}
              >{line}</span>
            ))}
          </pre>
        </div>
      )}
    </div>
  );
}

export default ToolChips;
