"use client";

import { Suspense, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ArrowLeft, Check, Copy, PanelRightClose, PanelRightOpen, Play, RotateCcw, Square } from "lucide-react";
import Loading from "@/components/Loading";
import { TransitionLink } from "@/components/catalog/RouteTransition";
import { GlassTabs, type GlassTabOption } from "@/components/ui/glass-tab-bar";
import { useI18n } from "@/components/i18n/I18nProvider";
import { playSound } from "@/lib/sounds";
import { useClipboard } from "@/lib/use-clipboard";
import { cn } from "@/lib/utils";

export const CATALOG_EASE = [0.22, 1, 0.36, 1] as const;

export const TOOL_BTN =
  "grid size-9 cursor-pointer place-items-center rounded-full border border-black/[0.07] bg-white/88 text-foreground shadow-xs backdrop-blur-xl transition-transform hover:scale-95 active:scale-90 dark:border-white/[0.1] dark:bg-[#1e1e21]/90";

export function DemoControls({
  playing,
  onPlayingChange,
  onReset,
  resetLabel,
  children,
}: {
  playing: boolean;
  onPlayingChange: (playing: boolean) => void;
  onReset: () => void;
  resetLabel: string;
  children?: ReactNode;
}) {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const label = playing
    ? zh ? "停止演示" : "Stop demonstration"
    : zh ? "演示交互" : "Show me how";

  return (
    <>
      <button
        type="button"
        aria-pressed={playing}
        aria-label={label}
        title={label}
        onClick={() => {
          playSound(playing ? "close" : "pop", { volume: 0.5 });
          onPlayingChange(!playing);
        }}
        className={cn(
          TOOL_BTN,
          playing && "border-transparent bg-foreground text-background dark:bg-foreground",
        )}
      >
        {playing ? (
          <Square className="size-3 fill-current" />
        ) : (
          <Play className="size-3.5 translate-x-[0.5px] fill-current" />
        )}
      </button>
      {children}
      <button
        type="button"
        onClick={() => {
          playSound("reset", { volume: 0.65 });
          onReset();
        }}
        aria-label={resetLabel}
        title={resetLabel}
        className={TOOL_BTN}
      >
        <RotateCcw className="size-4" />
      </button>
    </>
  );
}

export function CatalogPageTransition({
  pageKey,
  className,
  children,
}: {
  pageKey: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <main key={pageKey} className={className}>
        {children}
      </main>
    </MotionConfig>
  );
}

export type StageTabOption<T extends string> = {
  value: T;
  label: string;
};

type CatalogStageProps<T extends string> = {
  backHref?: string;
  backLabel?: string;
  transitionKey?: string;
  registry?: string;
  tabs?: readonly StageTabOption<T>[];
  activeTab?: T;
  onTabChange?: (value: T) => void;
  tabsAriaLabel?: string;
  stageClassName?: string;
  stageContent: ReactNode;
  codeContent?: ReactNode;
  stageFooter?: ReactNode;
  topRightExtra?: ReactNode;
  panelCategory?: string;
  panelTitle: string;
  panelSubtitle?: string;
  panelContent?: ReactNode;
  panelFooter?: ReactNode;
  sidePanel?: ReactNode;
  sidePanelFooter?: ReactNode;
  defaultSideOpen?: boolean;
  panelSize?: "wide" | "compact";
  showPanelHeader?: boolean;
  defaultOpen?: boolean;
};

const FLOATING_CHROME =
  "border border-black/[0.07] bg-white/92 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08),inset_0_0.5px_0_rgba(255,255,255,0.85)] backdrop-blur-xl dark:border-white/[0.1] dark:bg-[#1e1e21]/92 dark:shadow-[0_6px_20px_-4px_rgba(0,0,0,0.55),inset_0_0.5px_0_rgba(255,255,255,0.08)]";

const CARD_SURFACE =
  "rounded-[45px] bg-[color-mix(in_srgb,var(--foreground)_4.5%,var(--background))] [corner-shape:squircle] dark:bg-[color-mix(in_srgb,var(--foreground)_7%,var(--background))]";

export function CatalogStage<T extends string = string>({
  backHref,
  backLabel = "Back",
  transitionKey,
  tabs,
  activeTab,
  onTabChange,
  tabsAriaLabel = "View mode",
  stageClassName,
  stageContent,
  codeContent,
  stageFooter,
  topRightExtra,
  panelCategory,
  panelTitle,
  panelSubtitle,
  panelContent,
  panelFooter,
  sidePanel,
  sidePanelFooter,
  defaultSideOpen = false,
  showPanelHeader = true,
}: CatalogStageProps<T>) {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const [view, setView] = useState<"preview" | "code">("preview");
  const [sideOpen, setSideOpen] = useState(defaultSideOpen);
  const { copied: titleCopied, copy: copyTitle } = useClipboard();

  const customTabOptions: readonly GlassTabOption<T>[] | undefined = tabs?.map(
    (item) => ({
      value: item.value,
      label: item.label,
    }),
  );

  const previewCodeOptions: readonly GlassTabOption<"preview" | "code">[] = [
    { value: "preview", label: zh ? "预览" : "Preview" },
    { value: "code", label: zh ? "源码" : "Code" },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex w-full flex-col gap-3 pb-4">
        {/* top-level borderless stage card */}
        <section
          style={{ viewTransitionName: "vt-card" }}
          className={cn(
            CARD_SURFACE,
            "relative flex h-[calc(100dvh-2.25rem)] min-h-[520px] w-full overflow-hidden p-2",
            panelContent && "h-[calc(100dvh-5.5rem)]",
          )}
        >
          {/* left/main stage area */}
          <div
            className={cn(
              "relative flex min-w-0 flex-1 flex-col items-center justify-center p-4",
              stageClassName,
            )}
          >
            {/* top-left: circular back button (+ optional custom mode tabs) */}
            <div
              data-chrome
              className="absolute left-2.5 top-2.5 z-20 flex items-center gap-2"
            >
              {backHref && (
                <TransitionLink
                  href={backHref}
                  direction="back"
                  transitionKey={transitionKey}
                  onClick={() => playSound("softTap", { volume: 0.45 })}
                  aria-label={backLabel}
                  title={backLabel}
                  className={cn(
                    FLOATING_CHROME,
                    "grid size-10 shrink-0 place-items-center rounded-full text-foreground/80 transition-transform hover:scale-95 hover:text-foreground active:scale-90",
                  )}
                >
                  <ArrowLeft className="size-4" />
                </TransitionLink>
              )}

              {customTabOptions &&
                customTabOptions.length > 0 &&
                activeTab &&
                onTabChange &&
                view === "preview" && (
                  <GlassTabs<T>
                    aria-label={tabsAriaLabel}
                    role="tablist"
                    size="sm"
                    options={customTabOptions}
                    value={activeTab}
                    onValueChange={onTabChange}
                  />
                )}
            </div>

            {/* top-center: Preview / Code pill switcher */}
            {codeContent && (
              <div
                data-chrome
                className="absolute left-1/2 top-2.5 z-20 -translate-x-1/2"
              >
                <GlassTabs<"preview" | "code">
                  aria-label={zh ? "预览或源码" : "Preview or code"}
                  role="tablist"
                  size="sm"
                  options={previewCodeOptions}
                  value={view}
                  onValueChange={setView}
                />
              </div>
            )}

            {/* top-right: title pill + optional side-panel toggle icon */}
            {(!sidePanel || !sideOpen) && (
              <div
                data-chrome
                className="absolute right-2.5 top-2.5 z-30 flex items-center gap-1.5"
              >
                {topRightExtra}

                <button
                  type="button"
                  onClick={() => {
                    playSound("copy", { volume: 0.5 });
                    void copyTitle(panelTitle);
                  }}
                  title={
                    titleCopied
                      ? zh
                        ? "已复制"
                        : "Copied"
                      : zh
                        ? `点击复制 ${panelTitle}`
                        : `Copy "${panelTitle}"`
                  }
                  aria-label={
                    titleCopied
                      ? zh
                        ? "已复制名称"
                        : "Copied name"
                      : zh
                        ? `复制 ${panelTitle}`
                        : `Copy ${panelTitle}`
                  }
                  className={cn(
                    FLOATING_CHROME,
                    "group inline-flex h-10 cursor-pointer items-center rounded-full px-4 text-xs font-medium text-foreground transition-transform hover:scale-[0.98] active:scale-95",
                  )}
                >
                  <span>{panelTitle}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "inline-flex items-center overflow-hidden transition-[width,margin,opacity] duration-150",
                      titleCopied
                        ? "ml-1.5 w-3.5 opacity-100"
                        : "ml-0 w-0 opacity-0 group-hover:ml-1.5 group-hover:w-3.5 group-hover:opacity-100 group-focus-visible:ml-1.5 group-focus-visible:w-3.5 group-focus-visible:opacity-100",
                    )}
                  >
                    {titleCopied ? (
                      <Check className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="size-3 shrink-0 text-muted-foreground" />
                    )}
                  </span>
                </button>

                {sidePanel && (
                  <button
                    type="button"
                    onClick={() => {
                      playSound("pop", { volume: 0.55 });
                      setSideOpen(true);
                    }}
                    aria-label={zh ? "展开控件面板" : "Show controls panel"}
                    className={cn(
                      FLOATING_CHROME,
                      "grid size-10 cursor-pointer place-items-center rounded-full text-foreground/80 transition-transform hover:scale-95 hover:text-foreground active:scale-90",
                    )}
                  >
                    <PanelRightOpen className="size-4" />
                  </button>
                )}
              </div>
            )}

            {view === "code" && codeContent ? (
              <div className="sfx-view-in flex size-full flex-1 flex-col px-2 pb-2 pt-16 md:px-4">
                {codeContent}
              </div>
            ) : (
              <Suspense fallback={<Loading />}>{stageContent}</Suspense>
            )}

            {stageFooter && view === "preview" && (
              <div
                data-chrome
                className="absolute bottom-2.5 right-2.5 z-20 flex items-center gap-1.5"
              >
                {stageFooter}
              </div>
            )}
          </div>

          {/* optional in-stage white floating controls panel matching reference */}
          <AnimatePresence initial={false}>
            {sidePanel && sideOpen && (
              <motion.aside
                key="in-stage-side-panel"
                initial={{ opacity: 0, x: 24, width: 0 }}
                animate={{ opacity: 1, x: 0, width: 300 }}
                exit={{ opacity: 0, x: 24, width: 0 }}
                transition={{ duration: 0.26, ease: CATALOG_EASE }}
                className="relative z-30 shrink-0 overflow-hidden max-md:absolute max-md:inset-y-2 max-md:right-2 max-md:w-[min(88vw,300px)]"
              >
                <div className="flex h-full w-full flex-col justify-between overflow-hidden rounded-[36px] bg-background p-5 shadow-xs [corner-shape:squircle]">
                  <div className="no-scrollbar min-h-0 flex-1 space-y-5 overflow-y-auto">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="truncate text-base font-semibold tracking-tight text-foreground">
                          {panelTitle}
                        </h2>
                        {panelCategory && (
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {panelCategory}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          playSound("close", { volume: 0.5 });
                          setSideOpen(false);
                        }}
                        aria-label={zh ? "收起控件面板" : "Hide controls panel"}
                        className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
                      >
                        <PanelRightClose className="size-4" />
                      </button>
                    </div>

                    {sidePanel}
                  </div>

                  {sidePanelFooter && (
                    <div className="pt-4">{sidePanelFooter}</div>
                  )}
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </section>

        {/* matching borderless sibling card below (only rendered when content is provided) */}
        {panelContent && (
          <section className={cn(CARD_SURFACE, "p-6 md:p-10")}>
            <div className="mx-auto w-full max-w-4xl">
              {showPanelHeader && (
                <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-runde text-xl font-semibold tracking-tight text-foreground">
                    {panelTitle}
                  </h2>
                  {(panelCategory || panelSubtitle) && (
                    <span className="text-xs text-muted-foreground">
                      {panelCategory ?? panelSubtitle}
                    </span>
                  )}
                </div>
              )}

              {panelContent}

              {panelFooter && (
                <div className="mt-6 max-w-xs border-t border-foreground/8 pt-5">
                  {panelFooter}
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </MotionConfig>
  );
}
