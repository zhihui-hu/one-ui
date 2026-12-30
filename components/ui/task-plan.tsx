"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { Check, CircleAlert, Clock3, ListChecks, Pencil, Plus, X } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export type PlanStep = {
  id: string;
  label: string;
  status: "pending" | "running" | "waiting" | "done" | "error";
};
export type PlanAction = "run" | "pause" | "approve" | "skip" | "retry" | "reset";

export type TaskPlanProps = Omit<ComponentProps<"div">, "children" | "lang"> & {
  lang?: "zh" | "en";
  heading?: string;
  steps?: PlanStep[];
  onStepsChange?: (steps: PlanStep[]) => void;
  onAction?: (action: PlanAction, id: string) => void;
};

const button = "inline-flex min-h-8 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-xs font-medium focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-45 motion-safe:transition-colors";
const iconButton = "grid size-7 shrink-0 cursor-pointer place-items-center rounded-lg hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring";

export function TaskPlan({
  lang = "en",
  heading,
  steps,
  onStepsChange,
  onAction,
  className,
  ...props
}: TaskPlanProps) {
  const zh = lang === "zh";
  const initial: PlanStep[] = [
    { id: "collect", label: zh ? "整理本周的更新记录" : "Collect this week’s changes", status: "pending" },
    { id: "draft", label: zh ? "按项目起草周报" : "Draft a summary by project", status: "pending" },
    { id: "review", label: zh ? "确认周报内容" : "Approve the draft", status: "pending" },
    { id: "save", label: zh ? "导出为 Markdown" : "Export as Markdown", status: "pending" },
  ];
  const [local, setLocal] = useState<PlanStep[]>();
  const [skipped, setSkipped] = useState<string[]>([]);
  const [editing, setEditing] = useState<{ id: string | null; label: string }>();
  const nextId = useRef(0);
  const plan = steps ?? local ?? initial;
  const completed = plan.filter((row) => row.status === "done").length;
  const current = plan.find((row) => row.status !== "done");
  const canEdit = (!steps || !!onStepsChange) && (!plan.length || current?.status === "pending");
  const command: PlanAction = !current ? "reset" : current.status === "running" ? "pause" : current.status === "waiting" ? "approve" : current.status === "error" ? "retry" : "run";
  const labels = zh
    ? { run: "执行计划", pause: "暂停", approve: "批准", skip: "跳过", retry: "重试", reset: "重置" }
    : { run: "Run plan", pause: "Pause", approve: "Approve", skip: "Skip", retry: "Retry", reset: "Reset" };
  const states = zh
    ? { pending: "待执行", running: "执行中", waiting: "待批准", done: "已完成", error: "失败" }
    : { pending: "Pending", running: "Running", waiting: "Needs approval", done: "Done", error: "Failed" };

  useEffect(() => {
    if (steps || !local || current?.status !== "running") return;
    const index = local.indexOf(current);
    const timer = setTimeout(() => {
      setLocal(local.map<PlanStep>((row, i) => {
        if (index === i) return { ...row, status: "done" };
        if (index + 1 === i) return { ...row, status: row.id === "review" ? "waiting" : "running" };
        return row;
      }));
    }, 1500);
    return () => clearTimeout(timer);
  }, [steps, local, current]);

  const act = (action: PlanAction) => {
    if (!plan.length || (steps && !onAction)) return;
    onAction?.(action, (current ?? plan[0]).id);
    if (steps) return;
    if (action === "skip" && current) setSkipped((prev) => [...prev, current.id]);
    if (action === "reset") setSkipped([]);
    const resume = action === "approve" || action === "skip";
    const index = current ? plan.indexOf(current) : -1;
    setLocal(plan.map<PlanStep>((row, i) => {
      if (action === "reset") return { ...row, status: "pending" };
      if (i === index) return { ...row, status: action === "pause" ? "pending" : resume ? "done" : "running" };
      if (resume && i === index + 1) return { ...row, status: "running" };
      return row;
    }));
  };

  const update = (next: PlanStep[]) => {
    if (!steps) setLocal(next);
    onStepsChange?.(next);
    setEditing(undefined);
  };

  const save = () => {
    const label = editing?.label.trim();
    if (!label || !editing || !canEdit) return;
    if (editing.id !== null) {
      update(plan.map((row) => row.id === editing.id ? { ...row, label } : row));
    } else {
      let id: string;
      do { id = "step-" + nextId.current++; } while (plan.some((row) => row.id === id));
      update([...plan, { id, label, status: "pending" }]);
    }
  };

  return (
    <div
      {...props}
      lang={lang}
      data-slot="task-plan"
      className={cn("w-full max-w-lg rounded-3xl border border-border bg-background p-4 text-sm text-foreground shadow-sm dark:bg-neutral-900", className)}
    >
      <div className="flex items-center gap-2.5">
        <ListChecks aria-hidden className="size-5 shrink-0 text-primary" />
        <p className="min-w-0 flex-1 font-semibold [overflow-wrap:anywhere]">{heading ?? (zh ? "生成项目周报" : "Prepare the weekly report")}</p>
        <span role="status" className="font-mono text-xs text-muted-foreground">{completed} / {plan.length}</span>
      </div>
      <div aria-hidden className="mt-3 flex h-1 gap-1">
        {plan.map((step) => (
          <div key={step.id} className={cn(
            "flex-1 rounded-full bg-foreground/10 motion-safe:transition-colors",
            step.status === "done" && "bg-primary",
            step.status === "running" && "bg-primary/50 motion-safe:animate-pulse",
            step.status === "waiting" && "bg-amber-500",
            step.status === "error" && "bg-destructive",
          )} />
        ))}
      </div>
      {!plan.length && <p className="mt-3 text-sm text-muted-foreground">{zh ? "暂无步骤" : "No steps yet"}</p>}
      <ol className="my-3 space-y-1">
        {plan.map((row, index) => {
          const { status } = row;
          const omitted = !steps && skipped.includes(row.id);
          return (
            <li
              key={row.id}
              className={cn("flex min-h-9 items-center gap-2.5 rounded-xl px-2 py-1", row === current && "bg-muted")}
              aria-current={row === current ? "step" : undefined}
            >
              <span className="grid size-5 shrink-0 place-items-center text-xs text-muted-foreground">
                {omitted ? "·" : status === "done" ? <Check aria-hidden className="size-4 text-emerald-600 dark:text-emerald-400" />
                  : status === "running" ? <Spinner aria-hidden className="size-4 text-primary" />
                  : status === "waiting" ? <Clock3 aria-hidden className="size-4 text-amber-600" />
                  : status === "error" ? <CircleAlert aria-hidden className="size-4 text-destructive" /> : index + 1}
              </span>
              <span className={cn("min-w-0 flex-1 [overflow-wrap:anywhere]", status === "done" && "text-muted-foreground", omitted && "line-through")}>
                {row.label}
                <span className="sr-only">{omitted ? (zh ? "已跳过" : "Skipped") : states[status]}</span>
              </span>
              {canEdit && status === "pending" && (
                <button
                  type="button"
                  aria-label={(zh ? "编辑 " : "Edit ") + row.label}
                  className={cn(iconButton, "text-muted-foreground hover:text-foreground")}
                  onClick={() => setEditing({ id: row.id, label: row.label })}
                >
                  <Pencil aria-hidden className="size-3.5" />
                </button>
              )}
            </li>
          );
        })}
      </ol>
      {editing && canEdit ? (
        <div className="flex flex-wrap items-center gap-1 border-t border-border pt-3">
          <input
            key={editing.id}
            autoFocus
            aria-label={zh ? "步骤名称" : "Step label"}
            value={editing.label}
            onChange={(event) => setEditing({ ...editing, label: event.target.value })}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === "Escape") setEditing(undefined);
              if (event.key === "Enter") {
                event.preventDefault();
                save();
              }
            }}
            className="min-w-24 flex-1 rounded-lg border border-border px-2.5 py-1.5 text-base focus-visible:outline-2 focus-visible:outline-ring sm:text-sm"
          />
          {editing.id !== null && plan.length > 1 && (
            <button type="button" className={cn(button, "text-destructive hover:bg-muted")} onClick={() => update(plan.filter((row) => row.id !== editing.id))}>
              {zh ? "删除" : "Delete"}
            </button>
          )}
          <button type="button" aria-label={zh ? "取消" : "Cancel"} className={iconButton} onClick={() => setEditing(undefined)}><X aria-hidden className="size-4" /></button>
          <button type="button" aria-label={zh ? "保存" : "Save"} className={cn(iconButton, "text-primary disabled:opacity-40")} onClick={save} disabled={!editing.label.trim()}><Check aria-hidden className="size-4" /></button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
          {canEdit && (
            <button type="button" onClick={() => setEditing({ id: null, label: "" })} className={cn(button, "mr-auto text-muted-foreground hover:bg-muted")}>
              <Plus aria-hidden className="size-3.5" /> {zh ? "添加步骤" : "Add step"}
            </button>
          )}
          {command === "approve" && <button type="button" disabled={!!steps && !onAction} className={cn(button, "bg-muted hover:bg-foreground/10")} onClick={() => act("skip")}>{labels.skip}</button>}
          <button type="button" hidden={!plan.length} disabled={!plan.length || (!!steps && !onAction)} className={cn(button, "bg-primary text-primary-foreground hover:bg-primary/90")} onClick={() => act(command)}>
            {labels[command]}
          </button>
        </div>
      )}
    </div>
  );
}

export default TaskPlan;
