"use client";

import { useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { FileIcon, getFileIconKind } from "@/components/ui/file-icons";

const SAMPLES = [
  { name: "src", isFolder: true, isOpen: true },
  { name: "assets", isFolder: true, isOpen: false },
  { name: "index.ts" },
  { name: "Button.tsx" },
  { name: "utils.js" },
  { name: "App.jsx" },
  { name: "package.json" },
  { name: "README.md" },
  { name: "globals.css" },
  { name: "index.html" },
  { name: "train.py" },
  { name: "server.go" },
  { name: "main.rs" },
  { name: "deploy.sh" },
  { name: "ci.yaml" },
  { name: ".env.local" },
  { name: "schema.sql" },
  { name: "logo.svg" },
  { name: "hero.png" },
  { name: "pnpm-lock.yaml" },
  { name: "Dockerfile" },
  { name: "LICENSE" },
] as const;

export default function Demo() {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const [query, setQuery] = useState("components/Dock.tsx");
  const resolvedKind = getFileIconKind(query);

  return (
    <div className="grid h-full place-items-center p-6">
      <div className="flex w-full max-w-lg flex-col gap-4">
        <div className="flex items-center gap-2.5 rounded-xl border border-border bg-background px-3 py-2 shadow-2xs">
          <FileIcon name={query} size={22} />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={zh ? "测试文件名" : "Test filename"}
            placeholder={zh ? "输入文件名，例如 Dockerfile" : "Type a filename, e.g. Dockerfile"}
            className="min-w-0 flex-1 bg-transparent font-mono text-xs text-foreground outline-none placeholder:text-muted-foreground"
          />
          <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
            {resolvedKind}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {SAMPLES.map((item) => (
            <div
              key={item.name}
              className="flex items-center gap-2 rounded-lg border border-border/70 bg-background/80 px-2.5 py-1.5 text-xs"
            >
              <FileIcon
                name={item.name}
                isFolder={"isFolder" in item ? item.isFolder : false}
                isOpen={"isOpen" in item ? item.isOpen : false}
                size={18}
              />
              <span className="truncate font-mono text-foreground">{item.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
