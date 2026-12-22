"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { CodeBlock } from "@/components/ui/code-block";
import { cn } from "@/lib/utils";
import { fetchSource, type SourceEntry } from "./fetchSource";

export default function SourceBrowser({ registry, initial, className }: {
  registry: string;
  initial?: SourceEntry;
  className?: string;
}) {
  const { lang, m } = useI18n();
  const zh = lang === "zh";
  const [entries, setEntries] = useState<Record<string, SourceEntry>>(() => initial ? { [registry]: initial } : {});
  const [selection, setSelection] = useState({ name: registry, file: 0 });
  const [failed, setFailed] = useState(false);
  const entry = entries[selection.name];
  const file = entry?.files[selection.file];
  const names = [...new Set([registry, ...Object.values(entries).flatMap((item) => item.registryDependencies)])];

  useEffect(() => {
    if (entry || failed) return;
    const controller = new AbortController();
    fetchSource(selection.name, controller.signal)
      .then((item) => {
        if (!controller.signal.aborted) setEntries((old) => ({ ...old, [item.name]: item }));
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [entry, failed, selection.name]);

  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      {names.length > 1 && (
        <select value={selection.name} className="w-full rounded-xl border bg-background px-3 py-2 text-xs"
          aria-label={zh ? "组件与依赖" : "Component and dependencies"}
          onChange={(event) => {
            setSelection({ name: event.target.value, file: 0 });
            setFailed(false);
          }}>
          {names.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
      )}
      {entry && entry.files.length > 1 && (
        <select value={selection.file} aria-label={zh ? "源码文件" : "Source file"}
          className="w-full rounded-xl border bg-background px-3 py-2 font-mono text-xs"
          onChange={(event) => setSelection({ ...selection, file: Number(event.target.value) })}>
          {entry.files.map((item, i) => <option key={item.path} value={i}>{item.target ?? item.path}</option>)}
        </select>
      )}
      {file ? (
        <CodeBlock key={file.path} code={file.content} filename={file.path.split("/").pop()}
          labels={{ copy: m.common.copy, copied: m.common.copied }} showLineNumbers
          className="min-h-0 flex-auto" />
      ) : failed ? (
        <button type="button" className="rounded-xl bg-muted p-4 text-sm" onClick={() => setFailed(false)}>
          {zh ? "源码加载失败，点击重试" : "Could not load source. Retry"}
        </button>
      ) : <p role="status" className="p-4 text-sm text-muted-foreground">{zh ? "正在加载源码…" : "Loading source…"}</p>}
    </div>
  );
}
