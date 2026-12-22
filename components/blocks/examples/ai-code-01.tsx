"use client";

import { useState } from "react";
import { Check, GitPullRequest, Undo2, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AiStatus } from "@/components/ui/ai-status";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { DiffTable, type DiffRow } from "@/components/ui/diff-table";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import { ResizablePanels } from "@/components/ui/resizable-panels";
import { TreeView } from "@/components/ui/tree-view";
import { playSound } from "@/lib/sounds";

const SPRING = { type: "spring", stiffness: 320, damping: 28, mass: 0.9 } as const;

const patches = [
  {
    file: "PlayButton.tsx",
    language: "tsx",
    note: "Give the icon button a name that matches its action.",
    zh: "为图标按钮提供与播放状态对应的无障碍名称。",
    before: ["<button", "  onClick={toggle}"],
    remove: ['  title="Playback"'],
    add: ['  type="button"', '  aria-label={playing ? "Pause" : "Play"}'],
    after: [">", "  {playing ? <Pause /> : <Play />}", "</button>"],
  },
  {
    file: "player.css",
    language: "css",
    note: "Restore a visible focus ring for keyboard navigation.",
    zh: "恢复键盘导航时的焦点轮廓。",
    before: [".transport button:focus-visible {"],
    remove: ["  outline: none;"],
    add: ["  outline: 2px solid currentColor;", "  outline-offset: 3px;"],
    after: ["}"],
  },
  {
    file: "progress.ts",
    language: "ts",
    note: "Handle missing duration and clamp the seek position.",
    zh: "处理时长缺失的情况，限制进度条取值范围。",
    before: ["export function progress(", "  time: number,", "  duration: number,", ") {"],
    remove: ["  return time / duration;"],
    add: ["  if (!(duration > 0)) return 0;", "  return Math.min(1, Math.max(0, time / duration));"],
    after: ["}"],
  },
];

type Decision = "applied" | "rejected";
type ViewMode = "patch" | "table" | "source";

export default function PatchReview({ isZh = false }: { isZh?: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const [active, setActive] = useState(0);
  const [view, setView] = useState<ViewMode>("patch");
  const [decisions, setDecisions] = useState<Record<string, Decision | undefined>>({});
  const patch = patches[active];
  const decision = decisions[patch.file];
  const remaining = patches.filter((p) => !decisions[p.file]).length;
  const code = [...patch.before, ...(decision === "applied" ? patch.add : patch.remove), ...patch.after].join("\n");
  const status = {
    applied: isZh ? "已应用" : "Applied",
    rejected: isZh ? "已拒绝" : "Rejected",
    pending: isZh ? "待审阅" : "Pending",
  };

  const diffRows: DiffRow[] = patches.map((item) => ({
    id: item.file,
    label: item.file,
    before: item.remove.join("\n").trim(),
    after: item.add.join("\n").trim(),
  }));

  function decide(next?: Decision) {
    playSound(next === "applied" ? "success" : next === "rejected" ? "close" : "undo", {
      volume: 0.7,
    });
    setDecisions({ ...decisions, [patch.file]: next });
    if (next) setView("source");
  }

  return (
    <motion.section
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : SPRING}
      className="@container mx-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-border/70 bg-background text-sm text-foreground shadow-xs"
    >
      <header className="flex flex-wrap items-center gap-2 border-b border-border/60 px-4 py-2.5">
        <GitPullRequest className="size-4 text-primary" />
        <h3 className="font-semibold tracking-tight">{isZh ? "代码变更审阅" : "Code review"}</h3>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          <AnimatedCounter value={remaining} /> {isZh ? "待处理" : "pending"}
        </span>
        <div className="ml-auto">
          <AiStatus
            state={remaining > 0 ? "waiting" : "done"}
            label={remaining > 0 ? (isZh ? "待审阅" : "Awaiting review") : (isZh ? "已完成" : "Reviewed")}
            timer={false}
          />
        </div>
      </header>

      <ResizablePanels defaultSize={30} minSize={22} maxSize={48} lang={isZh ? "zh" : "en"}>
        <nav
          aria-label={isZh ? "变更文件" : "Changed files"}
          className="min-w-0 border-b border-border/60 bg-muted/20 p-2 @[38rem]:border-b-0"
        >
          <TreeView
            lang={isZh ? "zh" : "en"}
            paths={patches.map(({ file }) => "src/player/" + file)}
            value={"src/player/" + patch.file}
            onValueChange={(path) => {
              const index = patches.findIndex(({ file }) => path === "src/player/" + file);
              if (index < 0) return;
              playSound("softTap", { volume: 0.55 });
              setActive(index);
              setView(decisions[patches[index].file] ? "source" : "patch");
            }}
            renderBadge={(path) => {
              const result = decisions[path.slice("src/player/".length)];
              const Icon = result === "applied" ? Check : X;
              return (
                <>
                  {result && <Icon aria-hidden className="size-3.5 shrink-0" />}
                  <span className="sr-only">{status[result ?? "pending"]}</span>
                </>
              );
            }}
          />
        </nav>

        <div className="min-w-0 space-y-3 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <p className="min-w-0 flex-1 text-sm text-foreground">{isZh ? patch.zh : patch.note}</p>
            <GlassTabs<ViewMode>
              aria-label={isZh ? "代码视图" : "Code view"}
              size="sm"
              value={view}
              onValueChange={setView}
              options={[
                { value: "patch", label: isZh ? "差异" : "Diff" },
                { value: "table", label: isZh ? "汇总" : "Table" },
                { value: "source", label: isZh ? "文件" : "File" },
              ]}
              className="[&>button]:px-2.5"
            />
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${patch.file}-${view}`}
              initial={reduced ? false : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -4 }}
              transition={reduced ? { duration: 0 } : { duration: 0.16 }}
            >
              {view === "source" ? (
                <CodeBlock
                  key={patch.file}
                  code={code}
                  language={patch.language}
                  filename={patch.file}
                  labels={isZh ? { copy: "复制", copied: "已复制", region: (lang) => lang + " 代码" } : undefined}
                />
              ) : view === "table" ? (
                <DiffTable
                  lang={isZh ? "zh" : "en"}
                  rows={diffRows}
                  className="max-w-none rounded-xl border-border/60 shadow-none"
                  onApply={(appliedRows) => {
                    playSound("success", { volume: 0.7 });
                    const next: Record<string, Decision | undefined> = { ...decisions };
                    for (const row of appliedRows) next[row.id] = "applied";
                    setDecisions(next);
                  }}
                />
              ) : (
                <div className="overflow-hidden rounded-xl border border-border/60 bg-muted/20">
                  <div className="flex items-center gap-2 border-b border-border/60 px-3 py-1.5 font-mono text-xs text-muted-foreground">
                    <span>{patch.file}</span>
                    <span className="ml-auto text-emerald-600 dark:text-emerald-400">+{patch.add.length}</span>
                    <span className="text-rose-600 dark:text-rose-400">-{patch.remove.length}</span>
                  </div>
                  <pre tabIndex={0} aria-label={isZh ? "差异" : "Diff"} className="overflow-x-auto py-2 text-xs leading-6">
                    <code className="block w-max min-w-full">
                      {[patch.before, patch.remove, patch.add, patch.after].map((lines, group) => (
                        <span
                          className={
                            group === 1
                              ? "block bg-rose-500/10 text-rose-700 dark:text-rose-300"
                              : group === 2
                                ? "block bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                                : "block text-muted-foreground"
                          }
                          key={group}
                        >
                          {lines.map((line, i) => (
                            <span className="block px-3" key={i}>
                              {group === 1 ? "- " : group === 2 ? "+ " : "  "}
                              {line}
                            </span>
                          ))}
                        </span>
                      ))}
                    </code>
                  </pre>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border/60 pt-3">
            <span role="status" className="mr-auto text-xs text-muted-foreground">
              {status[decision ?? "pending"]}
            </span>
            {decision ? (
              <Button type="button" size="sm" variant="outline" onClick={() => decide()}>
                <Undo2 /> {isZh ? "撤销" : "Undo"}
              </Button>
            ) : (
              <>
                <Button type="button" size="sm" variant="outline" onClick={() => decide("rejected")}>
                  <X /> {isZh ? "拒绝" : "Reject"}
                </Button>
                <Button type="button" size="sm" onClick={() => decide("applied")}>
                  <Check /> {isZh ? "应用" : "Apply"}
                </Button>
              </>
            )}
          </div>
        </div>
      </ResizablePanels>
    </motion.section>
  );
}
