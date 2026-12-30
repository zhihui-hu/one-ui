"use client";

import { useMemo, useState } from "react";
import { Clock, FileText, HardDrive, Share2, Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import FolderComponent from "@/components/ui/folder-component";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

type FilterMode = "all" | "starred" | "shared";

type WorkspaceFolder = {
  id: string;
  color: "blue" | "black" | "white";
  enName: string;
  zhName: string;
  items: number;
  sizeGb: number;
  enModified: string;
  zhModified: string;
  shared: boolean;
  defaultStarred: boolean;
  files: string[];
};

const FOLDERS: WorkspaceFolder[] = [
  {
    id: "design-system",
    color: "blue",
    enName: "Design System",
    zhName: "设计系统",
    items: 48,
    sizeGb: 8.4,
    enModified: "12m ago",
    zhModified: "12 分钟前",
    shared: true,
    defaultStarred: true,
    files: ["tokens-v4.fig", "motion-specs.md", "icon-grid.svg"],
  },
  {
    id: "brand-assets",
    color: "black",
    enName: "Brand Assets",
    zhName: "品牌资产",
    items: 31,
    sizeGb: 6.2,
    enModified: "2h ago",
    zhModified: "2 小时前",
    shared: true,
    defaultStarred: false,
    files: ["wordmark.svg", "deck-cover.png", "type-scale.pdf"],
  },
  {
    id: "q4-launch",
    color: "white",
    enName: "Q4 Launch",
    zhName: "Q4 发布计划",
    items: 19,
    sizeGb: 3.8,
    enModified: "Yesterday",
    zhModified: "昨天",
    shared: false,
    defaultStarred: true,
    files: ["keynote-v2.key", "launch-film.mov", "press-kit.zip"],
  },
];

const TOTAL_QUOTA_GB = 50;

export default function FolderComponentPage({ isZh = false }: { isZh?: boolean }) {
  const [filter, setFilter] = useState<FilterMode>("all");
  const [selectedId, setSelectedId] = useState<string>(FOLDERS[0].id);
  const [starredIds, setStarredIds] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(FOLDERS.map((folder) => [folder.id, folder.defaultStarred])),
  );

  const visibleFolders = useMemo(() => {
    if (filter === "starred") return FOLDERS.filter((f) => starredIds[f.id]);
    if (filter === "shared") return FOLDERS.filter((f) => f.shared);
    return FOLDERS;
  }, [filter, starredIds]);

  const activeFolder =
    visibleFolders.find((f) => f.id === selectedId) ?? visibleFolders[0] ?? FOLDERS[0];

  const totalUsedGb = useMemo(
    () => FOLDERS.reduce((sum, folder) => sum + folder.sizeGb, 0),
    [],
  );
  const usedPercent = Math.round((totalUsedGb / TOTAL_QUOTA_GB) * 100);

  const toggleStar = (id: string) => {
    const next = !starredIds[id];
    setStarredIds((prev) => ({ ...prev, [id]: next }));
    playSound(next ? "toggleOn" : "toggleOff", { volume: 0.5 });
  };

  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <Card
        cornerRadius={28}
        className="mx-auto w-full max-w-[660px]"
        style={{ padding: "1.25rem", gap: "1rem" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-[15px] font-semibold tracking-tight text-foreground">
              {isZh ? "工作区文件夹柜" : "Workspace Cabinet"}
            </h3>
            <p className="text-xs text-muted-foreground">
              {isZh
                ? "悬停或点击文件夹展开内部文档"
                : "Hover or click any folder to inspect contents"}
            </p>
          </div>

          <GlassTabs<FilterMode>
            size="sm"
            aria-label={isZh ? "筛选文件夹" : "Filter folders"}
            value={filter}
            onValueChange={(next) => {
              setFilter(next);
            }}
            options={[
              { value: "all", label: isZh ? "全部" : "All" },
              { value: "starred", label: isZh ? "星标" : "Starred" },
              { value: "shared", label: isZh ? "已共享" : "Shared" },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {visibleFolders.map((folder) => {
            const isSelected = activeFolder.id === folder.id;
            const isStarred = Boolean(starredIds[folder.id]);

            return (
              <div
                key={folder.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setSelectedId(folder.id);
                  playSound("softTap", { volume: 0.55 });
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelectedId(folder.id);
                    playSound("softTap", { volume: 0.55 });
                  }
                }}
                className={cn(
                  "group relative flex cursor-pointer flex-col items-center rounded-2xl border p-3 pt-4 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected
                    ? "border-foreground/20 bg-muted/65"
                    : "border-border/60 bg-muted/25 hover:border-foreground/15 hover:bg-muted/45",
                )}
              >
                <button
                  type="button"
                  aria-label={
                    isStarred
                      ? isZh
                        ? "取消星标"
                        : "Remove star"
                      : isZh
                        ? "添加星标"
                        : "Star folder"
                  }
                  onClick={(event) => {
                    event.stopPropagation();
                    toggleStar(folder.id);
                  }}
                  className="absolute top-2.5 right-2.5 z-10 grid size-7 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-background/80 hover:text-foreground"
                >
                  <Star
                    className={cn(
                      "size-3.5",
                      isStarred && "fill-amber-400 text-amber-400",
                    )}
                  />
                </button>

                <div className="flex h-[136px] w-full items-center justify-center overflow-visible">
                  <div className="origin-center scale-[0.62]">
                    <FolderComponent color={folder.color} size="sm" />
                  </div>
                </div>

                <div className="mt-1 flex w-full items-center justify-between gap-2 px-1">
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-foreground">
                      {isZh ? folder.zhName : folder.enName}
                    </div>
                    <div className="text-[11px] text-muted-foreground tabular-nums">
                      {folder.items} {isZh ? "项" : "items"} · {folder.sizeGb.toFixed(1)} GB
                    </div>
                  </div>
                  {folder.shared && (
                    <Share2
                      className="size-3.5 shrink-0 text-muted-foreground"
                      aria-label={isZh ? "已共享" : "Shared"}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-border/70 bg-muted/40 px-3.5 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-foreground">
                {isZh ? activeFolder.zhName : activeFolder.enName}
              </span>
              <span className="rounded-full bg-background px-2 py-0.5 text-[10px] font-medium text-muted-foreground tabular-nums">
                {activeFolder.items} {isZh ? "个文件" : "files"}
              </span>
              <span className="rounded-full bg-background px-2 py-0.5 text-[10px] font-medium text-muted-foreground tabular-nums">
                {activeFolder.sizeGb.toFixed(1)} GB
              </span>
            </div>

            <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Clock className="size-3" />
              <span>
                {isZh ? "更新于 " : "Updated "}
                {isZh ? activeFolder.zhModified : activeFolder.enModified}
              </span>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {activeFolder.files.map((file) => (
              <span
                key={file}
                className="inline-flex items-center gap-1 rounded-lg border border-border/60 bg-background/80 px-2 py-1 font-mono text-[11px] text-foreground/85"
              >
                <FileText className="size-3 text-muted-foreground" />
                {file}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5 border-t border-border/60 pt-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-muted-foreground">
              <HardDrive className="size-3.5" />
              {isZh ? "云端存储配额" : "Workspace storage"}
            </span>
            <span className="font-medium text-foreground tabular-nums">
              {totalUsedGb.toFixed(1)} GB / {TOTAL_QUOTA_GB} GB ({usedPercent}%)
            </span>
          </div>
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-sky-500 transition-all duration-300"
              style={{ width: `${(FOLDERS[0].sizeGb / TOTAL_QUOTA_GB) * 100}%` }}
            />
            <div
              className="h-full bg-neutral-800 transition-all duration-300 dark:bg-neutral-300"
              style={{ width: `${(FOLDERS[1].sizeGb / TOTAL_QUOTA_GB) * 100}%` }}
            />
            <div
              className="h-full bg-amber-400 transition-all duration-300"
              style={{ width: `${(FOLDERS[2].sizeGb / TOTAL_QUOTA_GB) * 100}%` }}
            />
          </div>
        </div>
      </Card>
    </div>
  );
}
