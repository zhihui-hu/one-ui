"use client";

import { useRef, useState, type ComponentProps } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export type TagInputProps = Omit<ComponentProps<"div">, "children" | "defaultValue" | "lang"> & {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  limit?: number;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  lang?: "en" | "zh";
};

const delimiter = /[,，;；\n]+/;

export function TagInput({
  value, defaultValue = [], onValueChange, limit = Infinity, name, disabled, placeholder, lang = "en", className, ...props
}: TagInputProps) {
  const [local, setLocal] = useState(defaultValue);
  const [draft, setDraft] = useState("");
  const [message, setMessage] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const tags = value ?? local;
  const zh = lang === "zh";
  const update = (next: string[]) => {
    if (value === undefined) setLocal(next);
    onValueChange?.(next);
  };
  const remove = (tag: string) => {
    update(tags.filter((t) => t !== tag));
    setMessage((zh ? "已移除 " : "Removed ") + tag);
    input.current?.focus();
  };
  const add = (text: string) => {
    const candidates = [...new Set(text.split(delimiter).map((s) => s.trim()).filter(Boolean))];
    const fresh = candidates.filter((tag) => !tags.includes(tag));
    const room = Math.max(0, limit - tags.length);
    const added = fresh.slice(0, room);
    const rest = fresh.slice(room);
    if (added.length) update([...tags, ...added]);
    setDraft(rest.join(", "));
    setMessage(rest.length ? (zh ? "已达标签上限" : "Tag limit reached") :
      added.length ? (zh ? "已添加 " : "Added ") + added.join(", ") :
      candidates.length ? (zh ? "标签已存在" : "Already added") : "");
  };

  return (
    <div {...props} data-slot="tag-input" lang={lang}
      className={cn("flex min-h-11 w-full flex-wrap items-center gap-1.5 rounded-2xl border border-input bg-background p-2 text-sm text-foreground focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/25", disabled && "opacity-50", className)}>
      {tags.map((tag) => (
        <span key={tag} className="flex max-w-full items-center gap-1 rounded-full bg-primary/10 py-1 pr-1 pl-2.5 text-xs font-medium text-primary">
          <span className="truncate">{tag}</span>
          <button type="button" disabled={disabled} aria-label={(zh ? "移除 " : "Remove ") + tag}
            onClick={() => remove(tag)} className="grid size-5 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-primary/10 focus-visible:outline-ring">
            <X aria-hidden className="size-3" />
          </button>
          {name && <input type="hidden" name={name} value={tag} disabled={disabled} />}
        </span>
      ))}
      <input ref={input} type="text" disabled={disabled} autoComplete="off" value={draft}
        placeholder={placeholder ?? (zh ? "输入后按回车" : "Type and press Enter")}
        aria-label={props["aria-label"] ?? (zh ? "添加标签" : "Add a tag")}
        className="h-7 min-w-24 flex-1 bg-transparent pl-1 text-sm outline-none placeholder:text-muted-foreground"
        onChange={(event) => { setDraft(event.target.value); setMessage(""); }}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing || event.keyCode === 229) return;
          if (event.key === "Enter" || delimiter.test(event.key)) {
            event.preventDefault();
            add(draft);
          } else if (event.key === "Backspace" && !draft && tags.length) remove(tags[tags.length - 1]);
        }}
        onPaste={(event) => {
          const text = event.clipboardData.getData("text");
          if (!delimiter.test(text)) return;
          event.preventDefault();
          const { selectionStart, selectionEnd } = event.currentTarget;
          add(draft.slice(0, selectionStart ?? draft.length) + text + draft.slice(selectionEnd ?? draft.length));
        }} />
      <span role="status" className={tags.length >= limit && draft && message ? "w-full text-xs text-destructive" : "sr-only"}>{message}</span>
    </div>
  );
}
