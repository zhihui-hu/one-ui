"use client";

import { useState, type ComponentProps } from "react";
import { Check, GitCompare, Minus, Plus, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export type DiffRow = {
  id: string;
  label: string;
  before: string;
  after: string;
};

export type DiffTableProps = Omit<ComponentProps<"div">, "children" | "lang"> & {
  lang?: "zh" | "en";
  rows?: DiffRow[];
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  onApply?: (rows: DiffRow[]) => void;
};

const checkbox = "size-4 shrink-0 cursor-pointer accent-primary focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default";

export function DiffTable({
  lang = "en",
  rows,
  selectedIds,
  onSelectionChange,
  onApply,
  className,
  ...props
}: DiffTableProps) {
  const zh = lang === "zh";
  const items: DiffRow[] = rows ?? [
    { id: "title", label: zh ? "标题" : "Title", before: zh ? "新页面" : "New page", after: zh ? "项目周报" : "Weekly report" },
    { id: "tag", label: zh ? "标签" : "Tag", before: "", after: zh ? "产品动态" : "Product" },
    { id: "owner", label: zh ? "负责人" : "Owner", before: "Avery", after: "Kai" },
    { id: "note", label: zh ? "备注" : "Note", before: zh ? "初稿" : "Draft", after: "" },
  ];
  const [local, setLocal] = useState<string[]>();
  const [applied, setApplied] = useState(false);
  const changed = items.filter((item) => item.before !== item.after);
  const ids = selectedIds ?? local;
  const selected = ids ? changed.filter((row) => ids.includes(row.id)) : changed;
  const all = changed.length > 0 && selected.length === changed.length;
  const locked = applied || (selectedIds !== undefined && !onSelectionChange);

  const update = (next: DiffRow[]) => {
    const keys = next.map((row) => row.id);
    if (!selectedIds) setLocal(keys);
    onSelectionChange?.(keys);
  };

  return (
    <div
      {...props}
      lang={lang}
      data-slot="diff-table"
      className={cn("w-full max-w-xl rounded-3xl border border-border bg-background text-sm text-foreground shadow-sm dark:bg-neutral-900", className)}
    >
      <div className="flex items-center gap-2 px-4 py-3.5">
        <GitCompare aria-hidden className="size-4 text-primary" />
        <span className="font-medium">{zh ? "建议修改" : "Suggested changes"}</span>
        <span className="ml-auto font-mono text-xs tabular-nums text-muted-foreground">{selected.length}/{changed.length}</span>
      </div>
      <table aria-label={zh ? "建议修改" : "Suggested changes"} className="w-full table-fixed text-left text-xs leading-relaxed [overflow-wrap:anywhere]">
        <thead className="border-y border-border bg-muted/60 text-muted-foreground">
          <tr>
            <th scope="col" className="w-9 py-2 pl-3.5">
              <input
                type="checkbox"
                ref={(input) => { if (input) input.indeterminate = selected.length > 0 && !all; }}
                aria-label={zh ? "选择全部变更" : "Select all changes"}
                className={checkbox}
                disabled={locked || !changed.length}
                checked={all}
                onChange={() => update(all ? [] : changed)}
              />
            </th>
            <th scope="col" className="w-[22%] px-1.5 font-medium">{zh ? "字段" : "Field"}</th>
            <th scope="col" className="px-1.5 font-medium">{zh ? "修改前" : "Before"}</th>
            <th scope="col" className="px-1.5 font-medium">{zh ? "修改后" : "After"}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {!items.length && (
            <tr>
              <td colSpan={4} className="p-4 text-center text-muted-foreground">
                {zh ? "暂无变更" : "No changes to review"}
              </td>
            </tr>
          )}
          {items.map((row) => {
            const checked = selected.includes(row);
            return (
              <tr key={row.id}>
                <td className="py-3 pl-3.5">
                  <input
                    type="checkbox"
                    aria-label={row.label}
                    className={checkbox}
                    checked={checked}
                    disabled={locked || row.before === row.after}
                    onChange={() => update(checked ? selected.filter((item) => item.id !== row.id) : [...selected, row])}
                  />
                </td>
                <th scope="row" className="px-1.5 py-2 font-medium">{row.label}</th>
                <td className="px-1.5 py-2">
                  {row.before ? (
                    <span className={cn("inline-flex items-start gap-0.5 rounded-md px-1 py-0.5 whitespace-pre-wrap motion-safe:transition-colors", checked && "bg-rose-500/10 text-rose-700 line-through dark:text-rose-300")}>
                      {checked && <Minus aria-hidden className="mt-1 size-3 shrink-0" />}
                      {row.before}
                    </span>
                  ) : <span className="text-muted-foreground">{zh ? "空" : "Empty"}</span>}
                </td>
                <td className="px-1.5 py-2 pr-3">
                  {row.after ? (
                    <span className={cn("inline-flex items-start gap-0.5 rounded-md px-1 py-0.5 whitespace-pre-wrap motion-safe:transition-colors", checked ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "text-muted-foreground")}>
                      {checked && <Plus aria-hidden className="mt-1 size-3 shrink-0" />}
                      {row.after}
                    </span>
                  ) : <span className="text-muted-foreground">{zh ? "空" : "Empty"}</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3">
        <span role="status" className="text-xs text-muted-foreground">
          {applied ? (zh ? "已应用" : "Applied") : (zh ? "已选择" : "Selected")} · {selected.length}
        </span>
        <button
          type="button"
          disabled={!selected.length}
          className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-3.5 text-xs font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-ring enabled:hover:bg-primary/90 disabled:cursor-default disabled:opacity-40 motion-safe:transition-colors"
          onClick={() => {
            if (onApply) onApply(selected);
            else setApplied(!applied);
          }}
        >
          {applied ? <RotateCcw aria-hidden className="size-3.5" /> : <Check aria-hidden className="size-3.5" />}
          {applied ? (zh ? "重新审阅" : "Review again") : (zh ? "应用所选" : "Apply selected")}
        </button>
      </div>
    </div>
  );
}

export default DiffTable;
