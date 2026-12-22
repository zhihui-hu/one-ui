"use client";

import { useEffect, useRef, useState } from "react";
import { Check, FileText, RotateCcw, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dropzone } from "@/components/ui/dropzone";
import { FilterChips } from "@/components/ui/filter-chips";
import { Progress } from "@/components/ui/progress";
import { playSound } from "@/lib/sounds";

type Upload = { id: number; name: string; size: number; percent: number; status: "running" | "failed" | "cancelled" | "done" };

export default function UploadCenter({ isZh = false }: { isZh?: boolean }) {
  const [jobs, setJobs] = useState<Upload[]>([
    { id: 1, name: "Cover.jpg", size: 1850261, percent: 100, status: "done" },
    { id: 2, name: "Field guide.pdf", size: 4207120, percent: 38, status: "failed" },
  ]);
  const [filters, setFilters] = useState<string[]>([]);
  const next = useRef(3);
  const active = jobs.some((job) => job.status === "running");
  const labels = isZh
    ? { running: "上传中", done: "已完成", cancelled: "已取消", failed: "失败" }
    : { running: "Uploading", done: "Completed", cancelled: "Cancelled", failed: "Failed" };
  const visible = jobs.filter((job) => !filters.length || filters.includes(job.status));
  const finished = jobs.filter((job) => job.status === "done").length;
  const previousDone = useRef(finished);

  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => {
      setJobs((prev) => prev.map((job): Upload => {
        if (job.status !== "running") return job;
        const percent = Math.min(100, job.percent + Math.max(2, Math.round(7 - job.size / 2097152)));
        return { ...job, percent, status: percent === 100 ? "done" : "running" };
      }));
    }, 240);
    return () => window.clearInterval(timer);
  }, [active]);

  useEffect(() => {
    if (!active && finished > previousDone.current) playSound("uploadComplete", { volume: 0.55 });
    previousDone.current = finished;
  }, [finished, active]);

  const change = (id: number, status: "cancelled" | "running") => {
    setJobs((prev) => prev.map((job) => job.id === id ? { ...job, status, percent: status === "running" ? 0 : job.percent } : job));
    if (status === "running") setFilters([]);
  };
  return (
    <section className="mx-auto w-full max-w-xl space-y-4 rounded-3xl border border-border bg-background p-5 text-foreground shadow-sm">
      <header className="flex items-baseline justify-between gap-2">
        <h3 className="text-base font-semibold tracking-tight">{isZh ? "上传中心" : "Upload center"}</h3>
        <span role="status" className="text-xs text-muted-foreground tabular-nums">{labels.done} · {finished} / {jobs.length}</span>
      </header>
      <Dropzone lang={isZh ? "zh" : "en"} accept="image/*,.pdf,.txt" maxSize={10 * 1048576} onFiles={(files) => {
        const entries = files.map(({ name, size }): Upload => ({ id: next.current++, name, size, percent: 0, status: "running" }));
        setJobs((prev) => [...entries, ...prev]);
        setFilters([]);
      }} />
      <p className="text-xs text-muted-foreground">{isZh ? "本地模拟进度，文件不会发送到服务器。" : "Simulated progress. Files stay on your device."}</p>
      <FilterChips aria-label={isZh ? "按状态筛选" : "Filter by status"}
        options={Object.entries(labels).map(([value, label]) => ({ value, label }))} value={filters} onValueChange={setFilters} />
      <ul className="divide-y divide-border">
        {visible.map((job) => {
          const running = job.status === "running";
          const done = job.status === "done";
          return (
            <li key={job.id} className="flex items-center gap-3 py-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-muted text-muted-foreground">
                {done ? <Check className="size-4 text-emerald-500" aria-hidden /> : <FileText className="size-4" aria-hidden />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{job.name}</div>
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                  <span>{(job.size / 1048576).toFixed(2)} MiB</span>
                  <span className={job.status === "failed" ? "text-destructive" : undefined}>{labels[job.status]}</span>
                  {running && <span className="ml-auto">{job.percent}%</span>}
                </div>
                {running && <Progress value={job.percent} aria-label={job.name} className="mt-2 h-1" />}
              </div>
              {!done && <Button type="button" variant="ghost" size="icon-sm"
                aria-label={(running ? (isZh ? "取消 " : "Cancel ") : (isZh ? "重试 " : "Retry ")) + job.name}
                onClick={() => change(job.id, running ? "cancelled" : "running")}>
                {running ? <X aria-hidden /> : <RotateCcw aria-hidden />}
              </Button>}
              {!running && <Button type="button" variant="ghost" size="icon-sm"
                aria-label={(isZh ? "移除 " : "Remove ") + job.name} onClick={() => setJobs((prev) => prev.filter((item) => item.id !== job.id))}>
                <Trash2 aria-hidden />
              </Button>}
            </li>
          );
        })}
      </ul>
      {!visible.length && <p role="status" className="py-4 text-center text-sm text-muted-foreground">{isZh ? "暂无匹配文件" : "No matching files"}</p>}
    </section>
  );
}
