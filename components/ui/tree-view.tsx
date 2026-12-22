"use client";

import { useRef, useState, type ComponentProps, type ReactNode } from "react";
import { ChevronRight, FileCode, FileText, Folder, FolderOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export type TreeViewProps = Omit<ComponentProps<"div">, "children" | "onSelect" | "defaultValue" | "lang"> & {
  paths: readonly string[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (path: string) => void;
  defaultCollapsed?: string[];
  renderBadge?: (path: string) => ReactNode;
  lang?: "en" | "zh";
};

type Entry = { path: string; name: string; parent: string; level: number; folder: boolean };

function buildTree(paths: readonly string[], collapsed: string[]) {
  const groups = new Map<string, Entry[]>();
  const seen = new Set<string>();
  for (const path of paths) {
    let parent = "";
    const parts = path.split("/");
    parts.forEach((name, index) => {
      const key = parent ? parent + "/" + name : name;
      if (!seen.has(key)) {
        const entries = groups.get(parent) ?? [];
        entries.push({ path: key, name, parent, level: index + 1, folder: index < parts.length - 1 });
        groups.set(parent, entries);
        seen.add(key);
      }
      parent = key;
    });
  }
  const rows: Entry[] = [];
  const visit = (parent: string) => {
    for (const entry of groups.get(parent) ?? []) {
      rows.push(entry);
      if (entry.folder && !collapsed.includes(entry.path)) visit(entry.path);
    }
  };
  visit("");
  return rows;
}

export function TreeView({
  paths, value, defaultValue, onValueChange, defaultCollapsed = [], renderBadge, lang = "en",
  className, ...props
}: TreeViewProps) {
  const [closed, setClosed] = useState(defaultCollapsed);
  const [local, setLocal] = useState(defaultValue);
  const [focus, setFocus] = useState<string>();
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const selected = value ?? local;
  const rows = buildTree(paths, closed);
  const active = rows.find((row) => row.path === focus) ?? rows.find((row) => row.path === selected) ?? rows[0];
  const toggle = (path: string) => {
    setClosed((prev) => prev.includes(path) ? prev.filter((key) => key !== path) : [...prev, path]);
  };

  return (
    <div {...props} role="tree" lang={lang} aria-label={props["aria-label"] ?? (lang === "zh" ? "文件" : "Files")}
      data-slot="tree-view" className={cn("w-full min-w-0 text-foreground", className)}>
      {rows.map(({ path, level, parent, folder, name }, i) => {
        const open = !closed.includes(path);
        const Icon = folder ? (open ? FolderOpen : Folder) : name.endsWith(".md") ? FileText : FileCode;
        return (
          <button type="button" key={path} role="treeitem" aria-level={level}
            ref={(element) => { if (element) buttons.current.set(path, element); else buttons.current.delete(path); }}
            aria-expanded={folder ? open : undefined} aria-selected={folder ? undefined : path === selected}
            tabIndex={active.path === path ? 0 : -1} onFocus={() => setFocus(path)}
            className="flex h-8 w-full cursor-pointer items-center gap-1.5 rounded-lg pr-2 text-left text-xs outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-selected:bg-primary/10 aria-selected:text-primary motion-safe:transition-colors"
            style={{ paddingLeft: 6 + (level - 1) * 12 }}
            onClick={() => {
              if (folder) return toggle(path);
              if (value === undefined) setLocal(path);
              onValueChange?.(path);
            }}
            onKeyDown={(event) => {
              let target: string | undefined;
              switch (event.key) {
                case "ArrowUp": target = rows[i - 1]?.path; break;
                case "ArrowDown": target = rows[i + 1]?.path; break;
                case "Home": target = rows[0].path; break;
                case "End": target = rows[rows.length - 1].path; break;
                case "ArrowLeft": if (folder && open) toggle(path); else target = parent; break;
                case "ArrowRight": if (folder && !open) toggle(path); else if (folder) target = rows[i + 1]?.path; break;
                default: return;
              }
              event.preventDefault();
              if (target) buttons.current.get(target)?.focus();
            }}
          >
            <ChevronRight aria-hidden className={cn("size-3 shrink-0 motion-safe:transition-transform", !folder && "invisible", open && "rotate-90")} />
            <Icon aria-hidden className={cn("size-4 shrink-0", folder && "text-primary")} />
            <span className="min-w-0 flex-1 truncate">{name}</span>
            {!folder && renderBadge?.(path)}
          </button>
        );
      })}
    </div>
  );
}
