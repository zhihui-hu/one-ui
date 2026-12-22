"use client";

import { useState } from "react";
import { Check, ChevronDown, CircleCheck, CircleDashed, CircleDot, Layers, LayoutGrid, PanelLeft, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const teams = ["Studio One", "Fieldnotes"];
const initial = [
  { id: 1, team: 0, name: "Brand guidelines", zh: "品牌规范", owner: "JN", done: false },
  { id: 2, team: 0, name: "Starter templates", zh: "入门模板", owner: "AY", done: false },
  { id: 3, team: 0, name: "Asset library", zh: "素材库", owner: "KM", done: true },
  { id: 4, team: 1, name: "Field interviews", zh: "实地访谈", owner: "KM", done: false },
  { id: 5, team: 1, name: "Reader survey", zh: "读者问卷", owner: "JN", done: true },
];

export default function WorkspaceRail({ isZh = false }: { isZh?: boolean }) {
  const [collapsed, setCollapsed] = useState(false);
  const [team, setTeam] = useState(0);
  const [filter, setFilter] = useState("all");
  const [projects, setProjects] = useState(initial);
  const [draft, setDraft] = useState("");
  const filters = [
    { id: "all", name: isZh ? "全部项目" : "All projects", icon: LayoutGrid },
    { id: "active", name: isZh ? "进行中" : "In progress", icon: CircleDot },
    { id: "done", name: isZh ? "已完成" : "Completed", icon: CircleCheck },
  ];
  const current = projects.filter((project) => project.team === team);
  const visible = current.filter((project) => filter === "all" || project.done === (filter === "done"));
  const toggleLabel = collapsed ? (isZh ? "展开导航" : "Expand sidebar") : (isZh ? "收起导航" : "Collapse sidebar");

  return (
    <div className="@container overflow-hidden rounded-3xl border border-black/[0.08] bg-white text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_28px_-10px_rgba(0,0,0,0.08)] dark:border-white/[0.1] dark:bg-[#161618] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35),0_14px_34px_-10px_rgba(0,0,0,0.6)]">
      <div className={cn("flex", !collapsed && "flex-col @lg:flex-row")}>
        <aside className={cn("shrink-0 bg-muted p-2 motion-safe:transition-[width]", collapsed ? "w-14" : "w-full @lg:w-48")}>
          <div className={cn("flex gap-1", collapsed && "flex-col")}>
            <label className="relative flex min-w-0 flex-1 items-center gap-2 rounded-xl p-2 hover:bg-foreground/5 focus-within:ring-2 focus-within:ring-ring">
              <span className={cn("grid size-6 shrink-0 place-items-center rounded-lg text-white", team ? "bg-teal-600" : "bg-indigo-600")}>
                <Layers className="size-4" aria-hidden />
              </span>
              {!collapsed && (
                <>
                  <span className="flex-1 truncate text-sm font-semibold">{teams[team]}</span>
                  <ChevronDown className="size-3.5" aria-hidden />
                </>
              )}
              <select value={team} aria-label={isZh ? "切换团队" : "Switch team"}
                onChange={(e) => { setTeam(Number(e.target.value)); setFilter("all"); setDraft(""); }}
                className="absolute inset-0 size-full cursor-pointer opacity-0">
                {teams.map((name, index) => <option key={name} value={index}>{name}</option>)}
              </select>
            </label>
            <Button type="button" size="icon-lg" variant="ghost" title={toggleLabel}
              aria-label={toggleLabel} aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)}>
              <PanelLeft aria-hidden />
            </Button>
          </div>
          <nav aria-label={isZh ? "项目状态" : "Project status"} className={cn("mt-2 grid gap-1", !collapsed && "grid-cols-3 @lg:grid-cols-1")}>
            {filters.map(({ id, name, icon: Icon }) => (
              <button key={id} type="button" aria-pressed={filter === id} aria-label={name} title={name} onClick={() => setFilter(id)}
                className={cn(
                  "flex h-9 cursor-pointer items-center justify-center gap-2 rounded-lg px-1 text-xs text-muted-foreground motion-safe:transition-colors hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm",
                  !collapsed && "@lg:justify-start @lg:px-3 @lg:text-sm",
                )}>
                <Icon className={cn("size-4 shrink-0", !collapsed && "hidden @sm:block", filter === id && "text-primary")} aria-hidden />
                {!collapsed && <span className="truncate">{name}</span>}
              </button>
            ))}
          </nav>
        </aside>
        <section className="min-w-0 flex-1 p-4 @lg:p-6">
          <p className="text-xs text-muted-foreground">{teams[team]}</p>
          <h3 className="mt-1 flex items-center gap-2 text-lg font-semibold">
            {filters.find(({ id }) => id === filter)?.name}
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium tabular-nums">{visible.length}</span>
          </h3>
          <ul className="my-4 min-h-36 divide-y divide-border">
            {visible.map((project) => {
              const name = isZh ? project.zh : project.name;
              const Status = project.done ? Check : CircleDashed;
              return (
                <li key={project.id}>
                  <button type="button" aria-pressed={project.done}
                    aria-label={(isZh ? "完成项目 " : "Complete project ") + name}
                    onClick={() => setProjects(projects.map((item) =>
                      item.id === project.id ? { ...item, done: !item.done } : item,
                    ))}
                    className="group flex min-h-12 w-full cursor-pointer items-center gap-2 py-2 text-left text-sm focus-visible:outline-2 focus-visible:outline-ring">
                    <Status aria-hidden className={cn("size-4 shrink-0", project.done ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground group-hover:text-primary")} />
                    <span className={cn("flex-1 wrap-anywhere", project.done && "text-muted-foreground line-through")}>{name}</span>
                    <span className="rounded-full bg-primary/10 p-1.5 text-[10px] font-medium text-primary">{project.owner}</span>
                  </button>
                </li>
              );
            })}
            {!visible.length && (
              <li className="py-10 text-center text-sm text-muted-foreground">{isZh ? "暂无此状态的项目" : "No projects with this status"}</li>
            )}
          </ul>
          <form className="flex gap-2" onSubmit={(event) => {
            event.preventDefault();
            const name = draft.trim();
            if (!name) return;
            setProjects([...projects, { id: projects.length + 1, team, name, zh: name, owner: "ML", done: false }]);
            setDraft("");
            setFilter("active");
          }}>
            <Input className="flex-1" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={60}
              placeholder={isZh ? "新项目名称" : "New project"} aria-label={isZh ? "项目名称" : "Project name"} />
            <Button type="submit" size="icon" disabled={!draft.trim()} aria-label={isZh ? "添加项目" : "Add project"}>
              <Plus aria-hidden />
            </Button>
          </form>
        </section>
      </div>
    </div>
  );
}
