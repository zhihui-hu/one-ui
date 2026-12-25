"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, Grid2x2, RotateCcw } from "lucide-react";
import { CatalogStage } from "@/components/catalog/CatalogStage";
import CatalogCodeAccordion from "@/components/catalog/CatalogCodeAccordion";
import { useI18n } from "@/components/i18n/I18nProvider";
import { GlassSlider } from "@/components/ui/glass-slider";
import { GlassTabs, type GlassTabOption } from "@/components/ui/glass-tab-bar";
import { playSound } from "@/lib/sounds";
import { useClipboard } from "@/lib/use-clipboard";
import { cn } from "@/lib/utils";
import { ICON_CATEGORIES } from "@/lib/catalog-modules";
import {
  ICON_CATEGORY_LIST,
  ICONS,
  formatIconSnippet,
  type CopyFormat,
} from "./catalog";
import {
  formatPackIconSnippet,
  getIconPackMeta,
  hasAdjustableStroke,
  toPackComponentName,
  type IconPackId,
  type PackCopyFormat,
} from "./packs";
import { PackIconSvg } from "./PackIconSvg";
import {
  getCachedIconScenario,
  getScenarioForIcon,
  loadIconScenario,
  type UnifiedIconItem,
} from "./scenarios";

const TOOL_BTN =
  "grid size-9 cursor-pointer place-items-center rounded-full border border-black/[0.07] bg-white/88 text-foreground shadow-xs backdrop-blur-xl transition-transform hover:scale-95 active:scale-90 dark:border-white/[0.1] dark:bg-[#1e1e21]/90";

export default function IconDetailPage({
  iconName,
  pack,
}: {
  iconName: string;
  pack?: IconPackId;
}) {
  if (pack) {
    return <PackIconDetailView pack={pack} iconName={iconName} />;
  }
  return <CuratedIconDetailView iconName={iconName} />;
}

function CuratedIconDetailView({ iconName }: { iconName: string }) {
  const { lang, m, href } = useI18n();
  const zh = lang === "zh";
  const entry = ICONS.find((item) => item.name === iconName)!;
  const Icon = entry.component;

  const [size, setSize] = useState(24);
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [copyFormat, setCopyFormat] = useState<CopyFormat>("jsx");
  const [showGrid, setShowGrid] = useState(true);
  const { copied, copy } = useClipboard(1400);

  const category = ICON_CATEGORY_LIST.find((c) => c.id === entry.category);
  const categoryLabel = zh ? category?.zh : category?.en;
  const snippet = formatIconSnippet(entry.name, copyFormat, size, strokeWidth);

  const formatOptions = useMemo<readonly GlassTabOption<CopyFormat>[]>(
    () => [
      { value: "jsx", label: "JSX" },
      { value: "import", label: zh ? "导入" : "Import" },
      { value: "name", label: zh ? "名称" : "Name" },
    ],
    [zh],
  );

  return (
    <CatalogStage
      backHref={href(`/icons/${entry.category}`)}
      backLabel={zh ? "返回图标库" : "All icons"}
      transitionKey={`icon:${entry.name}`}
      panelCategory={categoryLabel}
      panelTitle={entry.name}
      defaultSideOpen
      stageContent={
        <div className="sfx-view-in relative flex size-full flex-col items-center justify-center gap-6">
          <div
            style={{ viewTransitionName: "vt-hero" }}
            className={cn(
              "relative grid size-52 place-items-center rounded-[32px] bg-background shadow-xs ring-1 ring-foreground/[0.06]",
              showGrid &&
                "bg-[radial-gradient(circle,rgba(128,128,128,0.18)_1px,transparent_1px)] bg-[length:16px_16px]",
            )}
          >
            <Icon
              size={Math.max(40, size * 2.2)}
              strokeWidth={strokeWidth}
              className="text-foreground transition-all duration-150"
            />
          </div>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {size}px · stroke {strokeWidth}
          </span>
        </div>
      }
      codeContent={
        <CatalogCodeAccordion
          key={`icon-code-${entry.name}`}
          usage={formatIconSnippet(entry.name, "import", size, strokeWidth)}
          inlineCode={formatIconSnippet(entry.name, "jsx", size, strokeWidth)}
          inlineLanguage="tsx"
          defaultSection="code"
        />
      }
      stageFooter={
        <>
          <button
            type="button"
            aria-pressed={showGrid}
            onClick={() => setShowGrid((v) => !v)}
            aria-label={zh ? "切换参考网格" : "Toggle guide grid"}
            title={zh ? "参考网格" : "Guide grid"}
            className={cn(TOOL_BTN, showGrid && "text-primary")}
          >
            <Grid2x2 className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              playSound("reset", { volume: 0.6 });
              setSize(24);
              setStrokeWidth(2);
              setCopyFormat("jsx");
            }}
            aria-label={zh ? "重置参数" : "Reset controls"}
            title={zh ? "重置参数" : "Reset controls"}
            className={TOOL_BTN}
          >
            <RotateCcw className="size-4" />
          </button>
        </>
      }
      sidePanel={
        <div className="space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">
                {zh ? "尺寸" : "Size"}
              </span>
              <span className="font-mono text-[11px] font-medium tabular-nums text-foreground">
                {size}px
              </span>
            </div>
            <GlassSlider
              aria-label={zh ? "图标尺寸" : "Icon size"}
              min={16}
              max={48}
              step={2}
              value={size}
              onValueChange={setSize}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">
                {zh ? "描边" : "Stroke"}
              </span>
              <span className="font-mono text-[11px] font-medium tabular-nums text-foreground">
                {strokeWidth.toFixed(strokeWidth % 1 === 0 ? 0 : 2)}
              </span>
            </div>
            <GlassSlider
              aria-label={zh ? "描边粗细" : "Stroke width"}
              min={1}
              max={3}
              step={0.25}
              value={strokeWidth}
              onValueChange={setStrokeWidth}
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs text-muted-foreground">
              {zh ? "复制格式" : "Copy format"}
            </span>
            <GlassTabs
              aria-label={zh ? "复制格式" : "Copy format"}
              size="sm"
              options={formatOptions}
              value={copyFormat}
              onValueChange={setCopyFormat}
              className="grid w-full grid-cols-3"
            />
          </div>

          <div className="break-all rounded-[12px] bg-foreground/[0.045] px-3 py-2.5 font-mono text-[11px] leading-relaxed text-foreground/85 dark:bg-white/[0.06]">
            {snippet}
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {entry.keywords.map((kw) => (
              <span
                key={kw}
                className="rounded-full bg-foreground/[0.05] px-2.5 py-1 text-[11px] text-muted-foreground dark:bg-white/[0.06]"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      }
      sidePanelFooter={
        <button
          type="button"
          onClick={() => {
            playSound("copy", { volume: 0.55 });
            void copy(snippet);
          }}
          className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-foreground text-xs font-medium text-background transition-transform hover:scale-[0.985] active:scale-[0.96]"
        >
          {copied ? (
            <Check className="size-3.5" />
          ) : (
            <Copy className="size-3.5" />
          )}
          {copied ? m.common.copied : zh ? "复制代码" : "Copy snippet"}
        </button>
      }
    />
  );
}

function PackIconDetailView({
  pack,
  iconName,
}: {
  pack: IconPackId;
  iconName: string;
}) {
  const { lang, m, href } = useI18n();
  const zh = lang === "zh";
  const packMeta = getIconPackMeta(pack);
  const scenario = getScenarioForIcon(pack, iconName);
  const scenarioMeta = ICON_CATEGORIES.find((c) => c.slug === scenario);

  const [loaded, setLoaded] = useState<{
    key: string;
    item: UnifiedIconItem | null;
    failed: boolean;
  } | null>(null);

  const [size, setSize] = useState(24);
  const [strokeWidth, setStrokeWidth] = useState(pack === "heroicons" ? 1.5 : 2);
  const [copyFormat, setCopyFormat] = useState<PackCopyFormat>("jsx");
  const [showGrid, setShowGrid] = useState(true);
  const { copied, copy } = useClipboard(1400);

  const iconKey = `${pack}:${iconName}`;
  const cachedList = getCachedIconScenario(scenario);
  const cachedItem = cachedList?.find(
    (entry) => entry.pack === pack && entry.name === iconName,
  );
  const iconItem =
    cachedItem ?? (loaded?.key === iconKey ? loaded.item : null);
  const loading =
    !cachedList && !(loaded?.key === iconKey && (loaded.item || loaded.failed));

  useEffect(() => {
    if (getCachedIconScenario(scenario)) return;

    let cancelled = false;
    loadIconScenario(scenario)
      .then((items) => {
        if (cancelled) return;
        const found =
          items.find(
            (entry) => entry.pack === pack && entry.name === iconName,
          ) ?? null;
        setLoaded({ key: iconKey, item: found, failed: !found });
      })
      .catch(() => {
        if (cancelled) return;
        setLoaded({ key: iconKey, item: null, failed: true });
      });

    return () => {
      cancelled = true;
    };
  }, [scenario, pack, iconName, iconKey]);

  const body = iconItem?.body ?? "";
  const width = iconItem?.width ?? 24;
  const height = iconItem?.height ?? 24;
  const adjustableStroke = Boolean(body && hasAdjustableStroke(body));
  const componentName = toPackComponentName(pack, iconName);

  const snippet = body
    ? formatPackIconSnippet(
        pack,
        iconName,
        body,
        width,
        height,
        copyFormat,
        size,
        strokeWidth,
      )
    : "";

  const formatOptions = useMemo<readonly GlassTabOption<PackCopyFormat>[]>(
    () => [
      { value: "jsx", label: "JSX" },
      { value: "import", label: zh ? "导入" : "Import" },
      { value: "svg", label: "SVG" },
      { value: "name", label: zh ? "名称" : "Name" },
    ],
    [zh],
  );

  const defaultStroke = pack === "heroicons" ? 1.5 : 2;
  const scenarioLabel = scenarioMeta
    ? zh
      ? scenarioMeta.label.zh
      : scenarioMeta.label.en
    : zh
      ? "图标"
      : "Icons";

  return (
    <CatalogStage
      backHref={href(`/icons/${scenario}`)}
      backLabel={zh ? `返回 ${scenarioLabel}` : `Back to ${scenarioLabel}`}
      transitionKey={`icon:${pack}:${iconName}`}
      panelCategory={scenarioLabel}
      panelTitle={iconName}
      defaultSideOpen
      stageContent={
        <div className="sfx-view-in relative flex size-full flex-col items-center justify-center gap-6">
          <div
            style={{ viewTransitionName: "vt-hero" }}
            className={cn(
              "relative grid size-52 place-items-center rounded-[32px] bg-background shadow-xs ring-1 ring-foreground/[0.06]",
              showGrid &&
                "bg-[radial-gradient(circle,rgba(128,128,128,0.18)_1px,transparent_1px)] bg-[length:16px_16px]",
            )}
          >
            {loading ? (
              <div className="size-16 animate-pulse rounded-2xl bg-foreground/[0.08]" />
            ) : body ? (
              <PackIconSvg
                body={body}
                width={width}
                height={height}
                size={Math.max(40, size * 2.2)}
                strokeWidth={adjustableStroke ? strokeWidth : undefined}
                className="text-foreground transition-all duration-150"
              />
            ) : (
              <span className="text-xs text-muted-foreground">
                {zh ? "未找到该图标" : "Icon not found"}
              </span>
            )}
          </div>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {adjustableStroke
              ? `${size}px · stroke ${strokeWidth}`
              : `${size}px · ${packMeta.name}`}
          </span>
        </div>
      }
      codeContent={
        body ? (
          <CatalogCodeAccordion
            key={`icon-code-${pack}-${iconName}`}
            usage={formatPackIconSnippet(
              pack,
              iconName,
              body,
              width,
              height,
              "import",
              size,
              strokeWidth,
            )}
            inlineCode={formatPackIconSnippet(
              pack,
              iconName,
              body,
              width,
              height,
              "jsx",
              size,
              strokeWidth,
            )}
            inlineLanguage="tsx"
            defaultSection="code"
          />
        ) : null
      }
      stageFooter={
        <>
          <button
            type="button"
            aria-pressed={showGrid}
            onClick={() => setShowGrid((v) => !v)}
            aria-label={zh ? "切换参考网格" : "Toggle guide grid"}
            title={zh ? "参考网格" : "Guide grid"}
            className={cn(TOOL_BTN, showGrid && "text-primary")}
          >
            <Grid2x2 className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              playSound("reset", { volume: 0.6 });
              setSize(24);
              setStrokeWidth(defaultStroke);
              setCopyFormat("jsx");
            }}
            aria-label={zh ? "重置参数" : "Reset controls"}
            title={zh ? "重置参数" : "Reset controls"}
            className={TOOL_BTN}
          >
            <RotateCcw className="size-4" />
          </button>
        </>
      }
      sidePanel={
        <div className="space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">
                {zh ? "尺寸" : "Size"}
              </span>
              <span className="font-mono text-[11px] font-medium tabular-nums text-foreground">
                {size}px
              </span>
            </div>
            <GlassSlider
              aria-label={zh ? "图标尺寸" : "Icon size"}
              min={16}
              max={48}
              step={2}
              value={size}
              onValueChange={setSize}
            />
          </div>

          {adjustableStroke && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  {zh ? "描边" : "Stroke"}
                </span>
                <span className="font-mono text-[11px] font-medium tabular-nums text-foreground">
                  {strokeWidth.toFixed(strokeWidth % 1 === 0 ? 0 : 2)}
                </span>
              </div>
              <GlassSlider
                aria-label={zh ? "描边粗细" : "Stroke width"}
                min={1}
                max={3}
                step={0.25}
                value={strokeWidth}
                onValueChange={setStrokeWidth}
              />
            </div>
          )}

          <div className="space-y-2">
            <span className="block text-xs text-muted-foreground">
              {zh ? "复制格式" : "Copy format"}
            </span>
            <GlassTabs
              aria-label={zh ? "复制格式" : "Copy format"}
              size="sm"
              options={formatOptions}
              value={copyFormat}
              onValueChange={setCopyFormat}
              className="grid w-full grid-cols-4"
            />
          </div>

          <div className="max-h-32 overflow-y-auto break-all rounded-[12px] bg-foreground/[0.045] px-3 py-2.5 font-mono text-[11px] leading-relaxed text-foreground/85 dark:bg-white/[0.06]">
            {snippet || "..."}
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            <span className="rounded-full bg-foreground/[0.05] px-2.5 py-1 font-mono text-[11px] text-muted-foreground dark:bg-white/[0.06]">
              {packMeta.packageName}
            </span>
            <span className="rounded-full bg-foreground/[0.05] px-2.5 py-1 font-mono text-[11px] text-muted-foreground dark:bg-white/[0.06]">
              {packMeta.license}
            </span>
            <span className="rounded-full bg-foreground/[0.05] px-2.5 py-1 font-mono text-[11px] text-muted-foreground dark:bg-white/[0.06]">
              {componentName}
            </span>
          </div>
        </div>
      }
      sidePanelFooter={
        <button
          type="button"
          disabled={!snippet}
          onClick={() => {
            if (!snippet) return;
            playSound("copy", { volume: 0.55 });
            void copy(snippet);
          }}
          className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-foreground text-xs font-medium text-background transition-transform hover:scale-[0.985] active:scale-[0.96] disabled:opacity-50"
        >
          {copied ? (
            <Check className="size-3.5" />
          ) : (
            <Copy className="size-3.5" />
          )}
          {copied ? m.common.copied : zh ? "复制代码" : "Copy snippet"}
        </button>
      }
    />
  );
}
