"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ReorderList } from "@/components/ui/reorder-list";
import { Progress } from "@/components/ui/progress";
import { playSound } from "@/lib/sounds";

const steps = [
  { id: "team", en: "Name the workspace", zh: "设置工作区名称", done: true },
  { id: "members", en: "Invite a teammate", zh: "邀请团队成员", done: false },
  { id: "project", en: "Create a project", zh: "创建项目", done: false },
  { id: "share", en: "Share the first draft", zh: "分享第一份草稿", done: false },
];

export default function ProgressTracker({ isZh = false }: { isZh?: boolean }) {
  const [rows, setRows] = useState(steps);
  const done = rows.filter((step) => step.done).length;
  const complete = done === rows.length;
  const title = isZh ? "工作区设置" : "Workspace setup";
  return (
    <section className="mx-auto w-full max-w-md rounded-3xl border border-border bg-background p-5 text-foreground shadow-sm">
      <header className="flex items-center gap-3">
        <h3 className="font-semibold tracking-tight">{title}</h3>
        <span role="status" className="ml-auto text-sm font-medium text-primary tabular-nums">{done} / {rows.length}</span>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={isZh ? "重置" : "Reset"} onClick={() => {
          setRows(steps);
          playSound("reset", { volume: 0.45 });
        }}><RotateCcw aria-hidden /></Button>
      </header>
      <Progress aria-label={title} className="my-4 h-1.5" value={done} max={rows.length} />
      <ReorderList lang={isZh ? "zh" : "en"}
        items={rows.map((row) => ({ ...row, label: isZh ? row.zh : row.en }))}
        onItemsChange={(next) => setRows(next)}
        renderItem={(item) => (
          <div className="flex items-center gap-3 pr-2">
            <span className={item.done ? "flex-1 text-muted-foreground line-through" : "flex-1"}>{item.label}</span>
            <Checkbox aria-label={item.label} checked={item.done} onCheckedChange={(value) => {
              setRows(rows.map((row) => row.id === item.id ? { ...row, done: value === true } : row));
              playSound(value && done + 1 === rows.length ? "success" : value ? "toggleOn" : "toggleOff", { volume: 0.5 });
            }} />
          </div>
        )} />
      <p role="status" className="mt-4 text-xs text-muted-foreground">
        {complete ? (isZh ? "所有设置已完成。" : "Setup complete.") :
          (isZh ? "拖动手柄调整顺序，勾选已完成的步骤。" : "Drag the grips to reorder. Check off finished steps.")}
      </p>
    </section>
  );
}
