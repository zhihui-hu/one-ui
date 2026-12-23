"use client";

import { useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, Play, RotateCcw, Square } from "lucide-react";
import { CatalogStage } from "@/components/catalog/CatalogStage";
import CatalogCodeAccordion from "@/components/catalog/CatalogCodeAccordion";
import { SyntheticCursorOverlay } from "@/components/catalog/DemoPlayer";
import CopyButton from "@/components/CopyButton";
import DependencyPill from "@/components/Description/DependencyPill";
import InstallCommand from "@/components/Description/InstallCommand";
import PanelCode from "@/components/Description/PanelCode";
import PropsTable from "@/components/Description/PropsTable";
import { MailIcon } from "@/components/Description/icons";
import Tooltip from "@/components/Tooltip";
import LiveComponentPreview from "@/components/demos/LiveComponentPreview";
import SoundPills, { soundsForCategory } from "@/components/sounds/SoundPills";
import { Badge } from "@/components/ui/badge";
import { GlassTabs, type GlassTabOption } from "@/components/ui/glass-tab-bar";
import { useI18n } from "@/components/i18n/I18nProvider";
import {
  CONTACT_EMAIL,
  REGISTRY_HOMEPAGE,
  componentSlug,
  type ComponentItem,
} from "@/lib/components";
import { format } from "@/lib/i18n/format";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

const TOOL_BTN =
  "grid size-9 cursor-pointer place-items-center rounded-full border border-black/[0.07] bg-white/88 text-foreground shadow-xs backdrop-blur-xl transition-transform hover:scale-95 active:scale-90 dark:border-white/[0.1] dark:bg-[#1e1e21]/90";

type DocTab = "overview" | "props" | "usage";

type ComponentDetailStageProps = {
  item: ComponentItem;
  preview?: ReactNode;
};

export default function ComponentDetailStage({
  item,
  preview,
}: ComponentDetailStageProps) {
  const { lang, m, href } = useI18n();
  const zh = lang === "zh";
  const slug = componentSlug(item.href);
  const [revision, setRevision] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [docTab, setDocTab] = useState<DocTab>("overview");
  const stageRef = useRef<HTMLDivElement>(null);

  const categoryLabel = m.common.categories[item.category];
  const hasProps = Boolean(item.props && item.props.length > 0);
  const hasUsage = Boolean(item.registry || item.usage);

  const docTabOptions: GlassTabOption<DocTab>[] = [
    { value: "overview", label: zh ? "概览" : "Overview" },
    ...(hasProps
      ? [{ value: "props" as const, label: `${m.docs.sections.props} (${item.props!.length})` }]
      : []),
    ...(hasUsage
      ? [{ value: "usage" as const, label: zh ? "安装与用法" : "Install & Usage" }]
      : []),
  ];

  return (
    <CatalogStage
      backHref={href("/components")}
      backLabel={zh ? "返回组件总览" : "All components"}
      transitionKey={`component:${slug}`}
      registry={item.registry}
      panelCategory={categoryLabel}
      panelTitle={item.name}
      panelSize="wide"
      showPanelHeader={false}
      stageClassName="p-0"
      stageContent={
        <div
          ref={stageRef}
          key={`${slug}-${revision}`}
          className="sfx-view-in relative size-full overflow-hidden"
        >
          {preview ?? <LiveComponentPreview slug={slug} />}
          <SyntheticCursorOverlay
            containerRef={stageRef}
            playing={playing}
            seed={slug}
            onStop={() => setPlaying(false)}
          />
        </div>
      }
      codeContent={
        item.registry || item.usage ? (
          <CatalogCodeAccordion
            key={item.registry ?? slug}
            name={item.name}
            description={item.description}
            registry={item.registry}
            usage={item.usage}
            props={item.props}
            howItWorks={item.interaction ?? item.description}
            defaultSection={item.registry ? "install" : "usage"}
          />
        ) : undefined
      }
      stageFooter={
        <>
          <button
            type="button"
            aria-pressed={playing}
            onClick={() => {
              playSound(playing ? "close" : "pop", { volume: 0.5 });
              setPlaying((v) => !v);
            }}
            aria-label={
              playing
                ? zh
                  ? "停止演示"
                  : "Stop demonstration"
                : zh
                  ? "演示交互"
                  : "Show me how"
            }
            title={
              playing
                ? zh
                  ? "停止演示"
                  : "Stop demonstration"
                : zh
                  ? "演示交互"
                  : "Show me how"
            }
            className={cn(
              TOOL_BTN,
              playing &&
                "border-transparent bg-foreground text-background dark:bg-foreground",
            )}
          >
            {playing ? (
              <Square className="size-3 fill-current" />
            ) : (
              <Play className="size-3.5 translate-x-[0.5px] fill-current" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              playSound("reset", { volume: 0.65 });
              setPlaying(false);
              setRevision((value) => value + 1);
            }}
            aria-label={zh ? "重置预览" : "Reset preview"}
            title={zh ? "重置预览" : "Reset preview"}
            className={TOOL_BTN}
          >
            <RotateCcw className="size-4" />
          </button>
        </>
      }
      panelContent={
        <div className="space-y-6">
          {/* unified header without duplicate title */}
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-runde text-2xl font-semibold tracking-tight text-foreground">
                  {item.name}
                </h2>
                <Badge variant="secondary" className="rounded-full px-2.5 text-xs">
                  {categoryLabel}
                </Badge>
                {item.registry && (
                  <Badge
                    variant="outline"
                    className="rounded-full px-2.5 font-mono text-[11px] text-muted-foreground"
                  >
                    {item.registry}
                  </Badge>
                )}
              </div>
              {item.description && (
                <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              )}
            </div>

            {docTabOptions.length > 1 && (
              <GlassTabs<DocTab>
                aria-label={zh ? "文档章节" : "Documentation sections"}
                size="sm"
                options={docTabOptions}
                value={docTab}
                onValueChange={setDocTab}
                className="shrink-0 self-start"
              />
            )}
          </div>

          {docTab === "overview" && (
            <div className="sfx-view-in grid gap-4 md:grid-cols-2">
              {item.interaction && (
                <div className="rounded-[24px] bg-background p-6 shadow-2xs ring-1 ring-black/[0.04] dark:bg-[#1a1a1d] dark:ring-white/[0.08] md:col-span-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {m.docs.sections.interaction}
                  </h3>
                  <p className="mt-2.5 text-sm leading-7 text-foreground/85">
                    {item.interaction}
                  </p>
                </div>
              )}

              <div className="rounded-[24px] bg-background p-6 shadow-2xs ring-1 ring-black/[0.04] dark:bg-[#1a1a1d] dark:ring-white/[0.08]">
                <SoundPills sounds={soundsForCategory(item.category)} />
              </div>

              <div className="rounded-[24px] bg-background p-6 shadow-2xs ring-1 ring-black/[0.04] dark:bg-[#1a1a1d] dark:ring-white/[0.08]">
                <h3 className="text-xs font-semibold text-foreground">
                  {m.docs.sections.dependencies}
                </h3>
                {item.dependencies && item.dependencies.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {item.dependencies.map((dep) => (
                      <DependencyPill
                        key={dep.name}
                        name={dep.name}
                        icon={dep.icon}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="mt-2.5 text-xs text-muted-foreground">
                    {zh
                      ? "无额外第三方依赖，开箱即用。"
                      : "No extra dependencies required."}
                  </p>
                )}
              </div>
            </div>
          )}

          {docTab === "props" && hasProps && (
            <div className="sfx-view-in rounded-[24px] bg-background p-6 shadow-2xs ring-1 ring-black/[0.04] dark:bg-[#1a1a1d] dark:ring-white/[0.08]">
              <p className="mb-4 text-xs text-muted-foreground">
                {m.docs.propsHint}
              </p>
              <PropsTable props={item.props!} />
            </div>
          )}

          {docTab === "usage" && hasUsage && (
            <div className="sfx-view-in space-y-4">
              {item.registry && (
                <div className="rounded-[24px] bg-background p-6 shadow-2xs ring-1 ring-black/[0.04] dark:bg-[#1a1a1d] dark:ring-white/[0.08]">
                  <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {m.docs.sections.installation}
                  </h3>
                  <InstallCommand item={item} />
                </div>
              )}
              {item.usage && (
                <div className="rounded-[24px] bg-background p-6 shadow-2xs ring-1 ring-black/[0.04] dark:bg-[#1a1a1d] dark:ring-white/[0.08]">
                  <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {m.docs.sections.usage}
                  </h3>
                  <PanelCode
                    code={item.usage}
                    showLineNumbers
                    className="rounded-xl p-4"
                  />
                </div>
              )}
            </div>
          )}

          {/* compact footer bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-foreground/8 pt-4 text-xs text-muted-foreground">
            <span>{m.docs.panel.license[0]}</span>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`${REGISTRY_HOMEPAGE}/issues`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-full bg-background px-3 text-xs font-medium text-foreground shadow-2xs transition-colors hover:bg-muted"
              >
                <span>GitHub Issues</span>
                <ArrowUpRight aria-hidden className="size-3.5 opacity-60" />
              </a>
              <Tooltip
                label={format(m.docs.copyEmail, { email: CONTACT_EMAIL })}
                align="end"
              >
                <CopyButton
                  value={CONTACT_EMAIL}
                  label={format(m.docs.copyEmail, { email: CONTACT_EMAIL })}
                  title=""
                  idleIcon={<MailIcon />}
                  iconClassName="size-3.5"
                  className="h-8 gap-1.5 rounded-full bg-background px-3 text-xs font-medium text-foreground/80 shadow-2xs hover:bg-muted hover:text-foreground"
                >
                  <span>{CONTACT_EMAIL}</span>
                </CopyButton>
              </Tooltip>
            </div>
          </div>
        </div>
      }
    />
  );
}
