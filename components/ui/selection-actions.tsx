"use client";

import { useRef, useState, type ComponentProps } from "react";
import { ArrowDown, Check, MousePointer2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export type SelectionAction = {
  id: string;
  label: string;
  transform: (selection: string) => string;
};

export type SelectionActionsProps = Omit<ComponentProps<"div">, "children" | "lang"> & {
  lang?: "en" | "zh";
  text?: string;
  actions?: SelectionAction[];
  onTextChange?: (text: string) => void;
};

type Range = { start: number; end: number; source: string };
const button = "inline-flex min-h-8 cursor-pointer items-center justify-center gap-1 rounded-full px-3 text-xs font-medium focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-45 motion-safe:transition-colors";

export function SelectionActions({
  lang = "en",
  text,
  actions,
  onTextChange,
  onKeyDown,
  className,
  ...props
}: SelectionActionsProps) {
  const zh = lang === "zh";
  const field = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useState<string>();
  const [range, setRange] = useState<Range>();
  const [result, setResult] = useState<string>();
  const source = (text ?? draft ?? (zh
    ? "为了帮助大家更快地找到文档，我们计划在下周推出全新的搜索功能。用户可以按项目筛选结果，也可以保存常用搜索。"
    : "In order to help everyone find documents faster, we plan to launch our new search experience next week. Readers can filter by project and save their favorite searches.")).replace(/\r\n?/g, "\n");
  const selection = range?.source === source ? source.slice(range.start, range.end) : "";
  const preview = !!selection && result !== undefined;
  const commands = actions ?? [
    {
      id: "shorten",
      label: zh ? "精简" : "Shorten",
      transform: (value: string) => value
        .replace(/In order to /gi, "To ").replace("we plan to launch", "we’ll launch")
        .replace("为了帮助大家", "为帮助").replace("我们计划在", "我们将在").replace("全新的", "")
        .replace(/\s+/g, " "),
    },
    {
      id: "list",
      label: zh ? "转为列表" : "Make a list",
      transform: (value: string) => value.trim().split(/\n+|(?<=[.!?。！？])\s*/).filter(Boolean).map((row) => "• " + row).join("\n"),
    },
    {
      id: "quote",
      label: zh ? "引用" : "Quote",
      transform: (value: string) => value.split("\n").map((line) => "> " + line).join("\n"),
    },
  ];

  const select = (start: number, end: number) => {
    if (range?.source === source && range.start === start && range.end === end) return;
    setRange({ source, start, end });
    setResult(undefined);
  };
  const clear = () => {
    setRange(undefined);
    setResult(undefined);
    const end = range?.end ?? 0;
    field.current?.setSelectionRange(end, end);
    field.current?.focus();
  };
  const apply = () => {
    if (!range || !preview || result === undefined) return;
    const next = source.slice(0, range.start) + result + source.slice(range.end);
    if (text === undefined) setDraft(next);
    onTextChange?.(next);
    clear();
  };

  return (
    <div
      {...props}
      lang={lang}
      data-slot="selection-actions"
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.key === "Escape" && selection && !event.defaultPrevented) {
          event.preventDefault();
          clear();
        }
      }}
      className={cn("w-full max-w-xl space-y-3 rounded-3xl border border-border bg-background p-4 text-foreground shadow-sm dark:bg-neutral-900", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <MousePointer2 aria-hidden className="size-3.5" />
          {zh ? "选中文字进行编辑" : "Select text to edit"}
        </span>
        <button
          type="button"
          className={cn(button, "text-accent-foreground hover:bg-accent")}
          disabled={!source}
          onClick={() => {
            field.current?.focus();
            field.current?.select();
            select(0, source.length);
          }}
        >
          {zh ? "全选" : "Select all"}
        </button>
      </div>
      <textarea
        ref={field}
        readOnly
        rows={5}
        aria-label={zh ? "原文" : "Original text"}
        value={source}
        onSelect={(event) => select(event.currentTarget.selectionStart, event.currentTarget.selectionEnd)}
        className="block max-h-64 min-h-24 w-full resize-y rounded-xl bg-muted px-3 py-2.5 text-sm leading-relaxed selection:bg-primary/25 focus-visible:outline-2 focus-visible:outline-ring"
      />
      <div className="flex flex-wrap items-center gap-1.5">
        {commands.map((action) => (
          <button
            key={action.id}
            type="button"
            disabled={!selection.trim()}
            className={cn(button, "border border-border enabled:hover:bg-accent")}
            onClick={() => setResult(action.transform(selection))}
          >
            <Sparkles aria-hidden className="size-3.5 text-primary" />
            {action.label}
          </button>
        ))}
      </div>
      {preview && (
        <div className="rounded-2xl bg-accent/60 p-3">
          <p className="mb-1.5 flex items-center gap-1 text-xs font-medium text-accent-foreground">
            <ArrowDown aria-hidden className="size-3.5" />
            {result === selection ? (zh ? "无需修改" : "No changes") : (zh ? "预览更改" : "Preview changes")}
          </p>
          <p aria-live="polite" className="max-h-40 overflow-auto text-sm leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">{result}</p>
          <div className="mt-3 flex justify-end gap-1.5">
            <button type="button" className={cn(button, "hover:bg-background")} onClick={clear}>
              {zh ? "取消" : "Cancel"}
            </button>
            <button type="button" disabled={selection === result || (text !== undefined && !onTextChange)} className={cn(button, "bg-primary text-primary-foreground enabled:hover:bg-primary/90")} onClick={apply}>
              <Check aria-hidden className="size-3.5" />
              {zh ? "替换选区" : "Replace selection"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default SelectionActions;
