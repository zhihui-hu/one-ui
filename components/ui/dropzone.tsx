"use client";

import { useRef, useState, type ComponentProps } from "react";
import { CloudUpload } from "lucide-react";
import { cn } from "@/lib/utils";

export type FileRejection = "type" | "size" | "count";
export type DropzoneProps = Omit<ComponentProps<"div">, "lang"> & {
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  disabled?: boolean;
  onFiles?: (files: File[]) => void;
  onReject?: (file: File, reason: FileRejection) => void;
  lang?: "en" | "zh";
};

export function Dropzone({
  accept, multiple = true, maxSize, disabled, onFiles, onReject, lang = "en", children,
  className, onDragEnter, onDragLeave, onDragOver, onDrop, ...props
}: DropzoneProps) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [message, setMessage] = useState("");
  const zh = lang === "zh";
  const select = (files: FileList | null) => {
    if (!files?.length || disabled) return;
    const matches = accept?.toLowerCase().split(",").map((x) => x.trim()).filter(Boolean);
    const allowed: File[] = [];
    const failures: string[] = [];
    const reasons = zh
      ? { count: "只能选择一个文件", type: "不支持该格式", size: "文件过大" }
      : { count: "Choose one file", type: "Unsupported file type", size: "File too large" };
    for (const file of Array.from(files)) {
      const valid = !matches?.length || matches.some((rule) => {
        if (rule.startsWith(".")) return file.name.toLowerCase().endsWith(rule);
        if (rule === "*/*") return true;
        return rule.endsWith("/*") ? file.type.startsWith(rule.slice(0, -1)) : file.type === rule;
      });
      const reason = !valid ? "type" : maxSize !== undefined && file.size > maxSize ? "size"
        : !multiple && allowed.length ? "count" : null;
      if (reason) {
        onReject?.(file, reason);
        failures.push(file.name + " · " + reasons[reason]);
      } else allowed.push(file);
    }
    if (allowed.length) onFiles?.(allowed);
    setMessage(failures.join(", "));
  };

  return (
    <div {...props} data-slot="dropzone" lang={lang} data-dragging={over || undefined}
      className={cn("rounded-2xl border border-dashed border-border bg-muted/30 text-foreground motion-safe:transition-colors",
        over && "border-primary bg-primary/10", disabled && "opacity-50", className)}
      onDragEnter={(event) => {
        onDragEnter?.(event);
        if (!disabled && !event.defaultPrevented && event.dataTransfer.types.includes("Files")) setOver(true);
      }}
      onDragOver={(event) => {
        onDragOver?.(event);
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = disabled ? "none" : "copy";
      }}
      onDragLeave={(event) => {
        onDragLeave?.(event);
        if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setOver(false);
      }}
      onDrop={(event) => {
        onDrop?.(event);
        setOver(false);
        if (event.defaultPrevented) return;
        event.preventDefault();
        select(event.dataTransfer.files);
      }}
    >
      <input hidden type="file" ref={input} disabled={disabled} accept={accept} multiple={multiple}
        onChange={(event) => { select(event.currentTarget.files); event.currentTarget.value = ""; }} />
      <button type="button" disabled={disabled} onClick={() => input.current?.click()}
        className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-[inherit] px-4 py-6 text-center text-sm hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default">
        {children ?? <>
          <CloudUpload aria-hidden className={cn("size-7 text-primary motion-safe:transition-transform", over && "motion-safe:-translate-y-1")} />
          <span className="font-medium">{over ? (zh ? "松开添加文件" : "Release to add files") : (zh ? "拖入文件，或点击选择" : "Drop files or browse")}</span>
          {(accept || maxSize !== undefined) && <span className="text-xs text-muted-foreground">
            {[accept, maxSize !== undefined && (maxSize / 1048576).toLocaleString(lang, { maximumFractionDigits: 4 }) + " MiB"].filter(Boolean).join(" · ")}
          </span>}
        </>}
      </button>
      <p role="status" className="px-3 pb-3 text-xs text-destructive [overflow-wrap:anywhere] empty:hidden">{message}</p>
    </div>
  );
}
