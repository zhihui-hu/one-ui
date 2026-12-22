"use client";

import { useEffect, useState } from "react";
import { CodeXml, RotateCcw } from "lucide-react";
import CopyButton from "@/components/CopyButton";
import { PreviewPanel, type DescriptionPanelProps } from "@/components/Description/DescriptionPanel";
import InstallCommand from "@/components/Description/InstallCommand";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Card } from "@/components/ui/card";
import SourceBrowser from "@/components/Description/SourceBrowser";
import { fetchSource, copySource, type SourceEntry } from "@/components/Description/fetchSource";
import type { Block } from "@/lib/blocks";
import { BLOCK_CATEGORIES } from "@/lib/catalog-modules";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

export default function BlockPanel({ block, panel }: { block: Block; panel?: DescriptionPanelProps }) {
  const { lang, m } = useI18n();
  const zh = lang === "zh";
  const item = { name: block.title[lang], href: block.href, registry: block.id };
  const group = BLOCK_CATEGORIES.find((group) => group.slug === block.category);
  const [source, setSource] = useState<SourceEntry | null>(null);
  const [failed, setFailed] = useState(false);
  const [showSource, setShowSource] = useState(false);

  useEffect(() => {
    if (failed) return;
    const controller = new AbortController();
    fetchSource(block.id, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setSource(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [block.id, failed]);

  const copy = zh ? "复制示例源码" : "Copy example source";
  const retry = zh ? "重新加载源码" : "Retry source";
  const action = failed ? (
    <button
      type="button"
      title={retry}
      aria-label={retry}
      onClick={() => {
        playSound("reset", { volume: 0.65 });
        setFailed(false);
      }}
      className={cn(
        "grid cursor-pointer place-items-center text-primary transition-colors",
        panel
          ? "size-7.5 rounded-xl hover:bg-black/[0.06] dark:hover:bg-white/[0.1]"
          : "size-7 rounded-full bg-popover",
      )}
    >
      <RotateCcw className="size-4" />
    </button>
  ) : (
    <CopyButton
      value={source ? copySource(source) : ""}
      disabled={!source}
      label={copy}
      iconClassName="size-4"
      className={cn(
        "disabled:cursor-wait disabled:opacity-40",
        panel
          ? "size-7.5 rounded-xl text-muted-foreground hover:bg-black/[0.06] hover:text-foreground dark:hover:bg-white/[0.1]"
          : "rounded-full bg-popover text-foreground hover:text-primary",
      )}
    />
  );

  const dependencies = source ? [...source.registryDependencies, ...source.dependencies] : [];
  const details = (
    <div className={cn("flex min-w-0 flex-col gap-5", panel && "px-6 pt-20 pb-6")}>
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          {group && (
            <span className="rounded-full border border-black/[0.06] bg-muted/70 px-2 py-0.5 text-[11px] font-medium dark:border-white/[0.08] dark:bg-white/[0.05]">
              {group.label[lang]}
            </span>
          )}
          <span className="rounded-full border border-black/[0.06] bg-muted/40 px-2 py-0.5 font-mono text-[11px] text-foreground/75 dark:border-white/[0.08] dark:bg-white/[0.04]">
            {block.id}
          </span>
          {!panel && <span className="ml-auto">{action}</span>}
        </div>
        {panel && (
          <h2 className="font-runde text-xl font-semibold tracking-tight text-foreground">
            {item.name}
          </h2>
        )}
        <p className="text-sm leading-relaxed text-muted-foreground">{block.description[lang]}</p>
      </div>

      <section className="grid min-w-0 gap-2 border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
        <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          {m.docs.sections.installation}
        </h3>
        <InstallCommand item={item} />
      </section>

      {dependencies.length > 0 && (
        <section className="space-y-2 border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
          <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {m.docs.sections.dependencies}
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {dependencies.map((dep) => (
              <span
                key={dep}
                className="inline-flex items-center rounded-lg border border-black/[0.06] bg-muted/60 px-2 py-0.5 font-mono text-[11px] text-foreground/80 dark:border-white/[0.08] dark:bg-white/[0.05]"
              >
                {dep}
              </span>
            ))}
          </div>
        </section>
      )}
      {failed && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {zh ? "源码加载失败" : "Could not load the source."}
        </p>
      )}
    </div>
  );

  const code = source ? (
    <SourceBrowser key={block.id} registry={block.id} initial={source}
      className={panel ? "mx-4 mb-4 min-h-0 flex-1" : "mt-3 max-h-[70svh]"}
    />
  ) : (
    <div role="status" className="flex min-h-32 flex-1 items-center justify-center text-xs text-muted-foreground">
      {failed ? (
        <button
          type="button"
          onClick={() => {
            playSound("reset", { volume: 0.65 });
            setFailed(false);
          }}
          className="cursor-pointer rounded-xl bg-background px-3 py-1.5 text-primary"
        >
          {retry}
        </button>
      ) : zh ? "正在加载源码…" : "Loading source…"}
    </div>
  );

  if (panel) {
    return (
      <PreviewPanel {...panel} item={item} action={action} code={code}>
        {details}
      </PreviewPanel>
    );
  }

  return (
    <Card style={{ padding: "1.125rem" }}>
      {details}
      <div className="border-t border-black/[0.06] pt-3 dark:border-white/[0.08]">
        <button
          type="button"
          aria-expanded={showSource}
          onClick={() => {
            playSound(showSource ? "close" : "pop", { volume: 0.6 });
            setShowSource((open) => !open);
          }}
          className="flex min-h-8 w-full cursor-pointer items-center justify-between text-xs font-medium text-foreground/85 hover:text-foreground"
        >
          {showSource ? m.docs.hideSource : m.docs.viewSource}
          <CodeXml className="size-4 text-muted-foreground" />
        </button>
        {showSource && code}
      </div>
    </Card>
  );
}
