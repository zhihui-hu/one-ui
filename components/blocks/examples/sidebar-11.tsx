"use client";

import { useState } from "react";
import { PanelLeft, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResizablePanels } from "@/components/ui/resizable-panels";
import { TreeView } from "@/components/ui/tree-view";

const files = {
  "studio/notes/brief.md": [
    "# Weekend field guide\n\nA pocket guide to the city on foot.\n\n## Contents\n\n1. Start at the old station\n2. Follow the riverside path\n3. Visit the night market\n\nPrint run: 250 copies",
    "# 周末步行指南\n\n一本可以放进口袋的城市步行手册。\n\n## 目录\n\n1. 从老车站出发\n2. 沿河边小径散步\n3. 逛夜市\n\n首印数量：250 本",
  ],
  "studio/notes/credits.md": [
    "# Contributors\n\nWords by Eli Park\nPhotos by Nora Lee\nArt direction by Field Studio",
    "# 制作团队\n\n文字：Eli Park\n摄影：Nora Lee\n艺术指导：Field Studio",
  ],
  "studio/styles/colors.css": [
    ":root {\n  --paper: #fcf8ee;\n  --ink: #191b26;\n  --accent: #394dd0;\n}",
  ],
  "studio/styles/type.css": [
    "h1 {\n  font-family: Georgia, serif;\n  font-weight: 500;\n  line-height: 1.1;\n}",
  ],
  "studio/index.json": [
    '{\n  "edition": 3,\n  "city": "Portland",\n  "pages": 48,\n  "cover": "linen"\n}',
  ],
};

type Path = keyof typeof files;
const paths = Object.keys(files) as Path[];

export default function FileWorkspace({ isZh = false }: { isZh?: boolean }) {
  const [selected, setSelected] = useState<Path>("studio/notes/brief.md");
  const [size, setSize] = useState(32);
  const [previous, setPrevious] = useState(32);
  const sidebar = size > 0;
  const [changes, setChanges] = useState<Partial<Record<Path, string>>>({});
  const source = files[selected][isZh ? 1 : 0] ?? files[selected][0];
  const content = changes[selected] ?? source;
  const reset = isZh ? "还原文件" : "Restore file";
  const toggle = isZh ? "文件浏览器" : "File explorer";

  return (
    <div className="@container overflow-hidden rounded-3xl border border-black/[0.08] bg-white text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_28px_-10px_rgba(0,0,0,0.08)] dark:border-white/[0.1] dark:bg-[#161618] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35),0_14px_34px_-10px_rgba(0,0,0,0.6)]">
      <header className="flex items-center gap-2 border-b border-black/[0.06] bg-neutral-50/75 p-2 dark:border-white/[0.08] dark:bg-white/[0.025]">
        <Button type="button" variant="ghost" size="icon-sm" aria-pressed={sidebar} aria-label={toggle} title={toggle}
          onClick={() => setSize(sidebar ? 0 : previous)}>
          <PanelLeft aria-hidden />
        </Button>
        <div className="min-w-0 flex-1 truncate text-sm font-medium">
          <span className="hidden font-normal text-muted-foreground @md:inline">{selected.slice(0, selected.lastIndexOf("/") + 1)}</span>
          {selected.split("/").pop()}
        </div>
        <Button type="button" variant="ghost" size="icon-sm" disabled={changes[selected] === undefined}
          title={reset} aria-label={reset}
          onClick={() => setChanges({ ...changes, [selected]: undefined })}>
          <RotateCcw aria-hidden />
        </Button>
      </header>
      <ResizablePanels size={size} minSize={24} maxSize={58} lang={isZh ? "zh" : "en"}
        onSizeChange={(next) => { setSize(next); if (next) setPrevious(next); }}>
        <nav aria-label={toggle} className="max-h-44 overflow-auto border-b border-border bg-muted/30 p-2 @[38rem]:max-h-96 @[38rem]:border-b-0">
          <TreeView paths={paths} value={selected} lang={isZh ? "zh" : "en"}
            onValueChange={(path) => setSelected(path as Path)}
            renderBadge={(path) => changes[path as Path] !== undefined && (
              <span role="img" aria-label={isZh ? "已修改" : "Modified"} className="size-1.5 shrink-0 rounded-full bg-primary" />
            )} />
        </nav>
        <section className="flex min-w-0 flex-1 flex-col">
          <textarea key={selected} spellCheck={false} value={content}
            aria-label={(isZh ? "编辑文件 " : "Edit file ") + selected}
            onChange={(event) => {
              const value = event.target.value;
              setChanges({ ...changes, [selected]: value === source ? undefined : value });
            }}
            className="min-h-64 w-full flex-1 resize-none bg-transparent p-4 font-mono text-[13px] leading-6 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring @lg:min-h-80" />
          <div className="flex flex-wrap justify-between gap-2 border-t border-border px-4 py-2 text-xs text-muted-foreground">
            <span>{isZh ? "仅在当前预览中编辑" : "Edits stay in this preview"}</span>
            <span className="tabular-nums">{content.split("\n").length}{isZh ? " 行" : " lines"}</span>
          </div>
        </section>
      </ResizablePanels>
    </div>
  );
}
