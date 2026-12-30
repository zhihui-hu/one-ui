"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  Download,
  FlipHorizontal2,
  FlipVertical2,
  Grid2x2,
  Palette,
  RotateCcw,
  RotateCw,
} from "lucide-react";
import Loading from "@/components/Loading";
import { CatalogStage, TOOL_BTN } from "@/components/catalog/CatalogStage";
import CatalogCodeAccordion from "@/components/catalog/CatalogCodeAccordion";
import { useI18n } from "@/components/i18n/I18nProvider";
import { GlassSlider } from "@/components/ui/glass-slider";
import { GlassTabs, type GlassTabOption } from "@/components/ui/glass-tab-bar";
import { ICON_CATEGORIES } from "@/lib/catalog-modules";
import { playSound } from "@/lib/sounds";
import { useClipboard } from "@/lib/use-clipboard";
import { cn } from "@/lib/utils";
import {
  ICON_CATEGORY_LIST,
  ICONS,
  formatIconSnippet,
  type CopyFormat,
} from "./catalog";
import {
  buildRawSvg,
  formatPackIconSnippet,
  getIconPackMeta,
  hasAdjustableStroke,
  toPackComponentName,
  type IconPackId,
  type IconStyleOptions,
  type PackCopyFormat,
} from "./packs";
import { PackIconSvg } from "./PackIconSvg";
import {
  findIconInIndex,
  getCachedIconBody,
  getCachedIconIndex,
  getScenarioForIcon,
  loadIconChunk,
  loadIconIndex,
  type UnifiedIconItem,
} from "./scenarios";

const SIZE_PRESETS = [16, 20, 24, 32, 48] as const;

const COLOR_PRESETS: readonly { value: string; en: string; zh: string }[] = [
  { value: "currentColor", en: "Default", zh: "默认" },
  { value: "#3b82f6", en: "Blue", zh: "蓝色" },
  { value: "#10b981", en: "Emerald", zh: "翠绿" },
  { value: "#f59e0b", en: "Amber", zh: "琥珀" },
  { value: "#ef4444", en: "Red", zh: "红色" },
  { value: "#8b5cf6", en: "Violet", zh: "紫罗兰" },
  { value: "#ec4899", en: "Pink", zh: "玫红" },
];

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

function ColorPickerControl({
  color,
  onChange,
  zh,
}: {
  color: string;
  onChange: (next: string) => void;
  zh: boolean;
}) {
  const isCustom = !COLOR_PRESETS.some((preset) => preset.value === color);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{zh ? "颜色" : "Color"}</span>
        <span className="font-mono text-[11px] font-medium text-foreground">
          {color === "currentColor" ? (zh ? "默认" : "Default") : color}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {COLOR_PRESETS.map((preset) => {
          const active = color === preset.value;
          const isDefault = preset.value === "currentColor";
          return (
            <button
              key={preset.value}
              type="button"
              onClick={() => {
                playSound("softTap", { volume: 0.4 });
                onChange(preset.value);
              }}
              aria-label={zh ? preset.zh : preset.en}
              aria-pressed={active}
              title={zh ? preset.zh : preset.en}
              className={cn(
                "grid size-6.5 cursor-pointer place-items-center rounded-full border transition-transform hover:scale-105 active:scale-95",
                isDefault
                  ? "border-foreground/20 bg-foreground"
                  : "border-black/10 dark:border-white/15",
                active && "ring-2 ring-ring ring-offset-2 ring-offset-background",
              )}
              style={isDefault ? undefined : { backgroundColor: preset.value }}
            />
          );
        })}

        <label
          title={zh ? "自定义颜色" : "Custom color"}
          className={cn(
            "relative grid size-6.5 cursor-pointer place-items-center overflow-hidden rounded-full border border-foreground/15 bg-foreground/[0.05] text-muted-foreground transition-transform hover:scale-105 hover:text-foreground",
            isCustom && "ring-2 ring-ring ring-offset-2 ring-offset-background",
          )}
          style={isCustom ? { backgroundColor: color } : undefined}
        >
          {!isCustom && <Palette className="size-3.5" />}
          <input
            type="color"
            value={isCustom ? color : "#3b82f6"}
            onChange={(event) => onChange(event.target.value)}
            aria-label={zh ? "选择自定义颜色" : "Pick custom color"}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>
      </div>
    </div>
  );
}

function TransformControls({
  rotate,
  flipH,
  flipV,
  onRotateChange,
  onFlipHChange,
  onFlipVChange,
  zh,
}: {
  rotate: number;
  flipH: boolean;
  flipV: boolean;
  onRotateChange: (next: number) => void;
  onFlipHChange: (next: boolean) => void;
  onFlipVChange: (next: boolean) => void;
  zh: boolean;
}) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">
          {zh ? "旋转与翻转" : "Transform"}
        </span>
        <span className="font-mono text-[11px] font-medium tabular-nums text-foreground">
          {rotate}°
        </span>
      </div>
      <GlassSlider
        aria-label={zh ? "旋转角度" : "Rotation angle"}
        min={0}
        max={360}
        step={15}
        value={rotate}
        onValueChange={onRotateChange}
      />
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => {
            playSound("softTap", { volume: 0.4 });
            onRotateChange((rotate + 90) % 360);
          }}
          className="inline-flex h-8 cursor-pointer items-center justify-center gap-1 rounded-xl bg-foreground/[0.05] text-[11px] font-medium text-foreground/80 transition-colors hover:bg-foreground/[0.09] dark:bg-white/[0.07] dark:hover:bg-white/[0.11]"
        >
          <RotateCw className="size-3.5" />
          90°
        </button>
        <button
          type="button"
          aria-pressed={flipH}
          onClick={() => {
            playSound("softTap", { volume: 0.4 });
            onFlipHChange(!flipH);
          }}
          className={cn(
            "inline-flex h-8 cursor-pointer items-center justify-center gap-1 rounded-xl text-[11px] font-medium transition-colors",
            flipH
              ? "bg-foreground text-background"
              : "bg-foreground/[0.05] text-foreground/80 hover:bg-foreground/[0.09] dark:bg-white/[0.07] dark:hover:bg-white/[0.11]",
          )}
        >
          <FlipHorizontal2 className="size-3.5" />
          {zh ? "水平" : "Flip X"}
        </button>
        <button
          type="button"
          aria-pressed={flipV}
          onClick={() => {
            playSound("softTap", { volume: 0.4 });
            onFlipVChange(!flipV);
          }}
          className={cn(
            "inline-flex h-8 cursor-pointer items-center justify-center gap-1 rounded-xl text-[11px] font-medium transition-colors",
            flipV
              ? "bg-foreground text-background"
              : "bg-foreground/[0.05] text-foreground/80 hover:bg-foreground/[0.09] dark:bg-white/[0.07] dark:hover:bg-white/[0.11]",
          )}
        >
          <FlipVertical2 className="size-3.5" />
          {zh ? "垂直" : "Flip Y"}
        </button>
      </div>
    </div>
  );
}

function CuratedIconDetailView({ iconName }: { iconName: string }) {
  const { lang, m, href } = useI18n();
  const zh = lang === "zh";
  const entry = ICONS.find((item) => item.name === iconName)!;
  const Icon = entry.component;

  const [size, setSize] = useState(24);
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [color, setColor] = useState("currentColor");
  const [rotate, setRotate] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [copyFormat, setCopyFormat] = useState<CopyFormat>("jsx");
  const [showGrid, setShowGrid] = useState(true);
  const { copied, copy } = useClipboard(1400);

  const category = ICON_CATEGORY_LIST.find((c) => c.id === entry.category);
  const categoryLabel = zh ? category?.zh : category?.en;
  const snippet = formatIconSnippet(entry.name, copyFormat, size, strokeWidth);

  const transformCss = useMemo(() => {
    const parts: string[] = [];
    if (rotate % 360 !== 0) parts.push(`rotate(${rotate}deg)`);
    if (flipH) parts.push("scaleX(-1)");
    if (flipV) parts.push("scaleY(-1)");
    return parts.length > 0 ? parts.join(" ") : undefined;
  }, [rotate, flipH, flipV]);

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
              size={Math.min(136, Math.max(36, size * 2.2))}
              strokeWidth={strokeWidth}
              style={{
                ...(color !== "currentColor" ? { color } : undefined),
                ...(transformCss ? { transform: transformCss } : undefined),
              }}
              className="text-foreground transition-all duration-150"
            />
          </div>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {size}px · stroke {strokeWidth}
            {rotate !== 0 ? ` · ${rotate}°` : ""}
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
              setColor("currentColor");
              setRotate(0);
              setFlipH(false);
              setFlipV(false);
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
        <div className="space-y-4">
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
              max={64}
              step={2}
              value={size}
              onValueChange={setSize}
            />
            <div className="flex items-center gap-1">
              {SIZE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    playSound("softTap", { volume: 0.35 });
                    setSize(preset);
                  }}
                  className={cn(
                    "h-6 flex-1 cursor-pointer rounded-lg font-mono text-[10px] transition-colors",
                    size === preset
                      ? "bg-foreground text-background"
                      : "bg-foreground/[0.05] text-muted-foreground hover:text-foreground dark:bg-white/[0.07]",
                  )}
                >
                  {preset}
                </button>
              ))}
            </div>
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

          <ColorPickerControl color={color} onChange={setColor} zh={zh} />

          <TransformControls
            rotate={rotate}
            flipH={flipH}
            flipV={flipV}
            onRotateChange={setRotate}
            onFlipHChange={setFlipH}
            onFlipVChange={setFlipV}
            zh={zh}
          />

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

  const defaultStroke = pack === "heroicons" ? 1.5 : 2;
  const [size, setSize] = useState(24);
  const [strokeWidth, setStrokeWidth] = useState(defaultStroke);
  const [color, setColor] = useState("currentColor");
  const [rotate, setRotate] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [copyFormat, setCopyFormat] = useState<PackCopyFormat>("jsx");
  const [showGrid, setShowGrid] = useState(true);
  const { copied, copy } = useClipboard(1400);

  const iconKey = `${pack}:${iconName}`;
  const cachedIndex = getCachedIconIndex();
  const cachedEntry = cachedIndex
    ? findIconInIndex(cachedIndex, pack, iconName)
    : null;
  const cachedBody = cachedEntry ? getCachedIconBody(cachedEntry) : undefined;
  const cachedItem: UnifiedIconItem | null =
    cachedEntry && cachedBody !== undefined
      ? {
          pack: cachedEntry.pack,
          name: cachedEntry.name,
          body: cachedBody,
          width: cachedEntry.width,
          height: cachedEntry.height,
        }
      : null;
  const hasCachedItem = Boolean(cachedItem);

  const iconItem =
    cachedItem ?? (loaded?.key === iconKey ? loaded.item : null);
  const loading =
    !hasCachedItem &&
    !(loaded?.key === iconKey && (loaded.item || loaded.failed));

  useEffect(() => {
    if (hasCachedItem) return;

    let cancelled = false;
    loadIconIndex()
      .then((index) => {
        const entry = findIconInIndex(index, pack, iconName);
        if (!entry) {
          if (!cancelled) {
            setLoaded({ key: iconKey, item: null, failed: true });
          }
          return;
        }
        return loadIconChunk(entry.chunkId).then((chunk) => {
          if (cancelled) return;
          const body = chunk[entry.chunkOffset];
          if (body) {
            setLoaded({
              key: iconKey,
              item: {
                pack: entry.pack,
                name: entry.name,
                body,
                width: entry.width,
                height: entry.height,
              },
              failed: false,
            });
          } else {
            setLoaded({ key: iconKey, item: null, failed: true });
          }
        });
      })
      .catch(() => {
        if (cancelled) return;
        setLoaded({ key: iconKey, item: null, failed: true });
      });

    return () => {
      cancelled = true;
    };
  }, [hasCachedItem, pack, iconName, iconKey]);

  const body = iconItem?.body ?? "";
  const width = iconItem?.width ?? 24;
  const height = iconItem?.height ?? 24;
  const adjustableStroke = Boolean(body && hasAdjustableStroke(body));
  const componentName = toPackComponentName(pack, iconName);

  const styleOptions = useMemo<IconStyleOptions>(
    () => ({ color, rotate, flipH, flipV }),
    [color, rotate, flipH, flipV],
  );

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
        styleOptions,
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

  const scenarioLabel = scenarioMeta
    ? zh
      ? scenarioMeta.label.zh
      : scenarioMeta.label.en
    : zh
      ? "图标"
      : "Icons";

  const downloadSvg = () => {
    if (!body) return;
    playSound("softTap", { volume: 0.45 });
    const svg = buildRawSvg(body, width, height, size, strokeWidth, styleOptions);
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${iconName}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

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
              <Loading />
            ) : body ? (
              <PackIconSvg
                body={body}
                width={width}
                height={height}
                size={Math.min(136, Math.max(36, size * 2.2))}
                strokeWidth={adjustableStroke ? strokeWidth : undefined}
                color={color}
                rotate={rotate}
                flipH={flipH}
                flipV={flipV}
                className="text-foreground transition-all duration-150"
              />
            ) : (
              <span className="text-xs text-muted-foreground">
                {zh ? "未找到该图标" : "Icon not found"}
              </span>
            )}
          </div>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {size}px
            {adjustableStroke ? ` · stroke ${strokeWidth}` : ""}
            {rotate !== 0 ? ` · ${rotate}°` : ""}
            {flipH ? " · flipX" : ""}
            {flipV ? " · flipY" : ""}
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
              styleOptions,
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
              styleOptions,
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
            disabled={!body}
            onClick={downloadSvg}
            aria-label={zh ? "下载 SVG" : "Download SVG"}
            title={zh ? "下载 SVG" : "Download SVG"}
            className={cn(TOOL_BTN, "disabled:opacity-50")}
          >
            <Download className="size-4" />
          </button>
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
              setColor("currentColor");
              setRotate(0);
              setFlipH(false);
              setFlipV(false);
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
        <div className="space-y-4">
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
              max={64}
              step={2}
              value={size}
              onValueChange={setSize}
            />
            <div className="flex items-center gap-1">
              {SIZE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    playSound("softTap", { volume: 0.35 });
                    setSize(preset);
                  }}
                  className={cn(
                    "h-6 flex-1 cursor-pointer rounded-lg font-mono text-[10px] transition-colors",
                    size === preset
                      ? "bg-foreground text-background"
                      : "bg-foreground/[0.05] text-muted-foreground hover:text-foreground dark:bg-white/[0.07]",
                  )}
                >
                  {preset}
                </button>
              ))}
            </div>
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

          <ColorPickerControl color={color} onChange={setColor} zh={zh} />

          <TransformControls
            rotate={rotate}
            flipH={flipH}
            flipV={flipV}
            onRotateChange={setRotate}
            onFlipHChange={setFlipH}
            onFlipVChange={setFlipV}
            zh={zh}
          />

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

          <div className="max-h-28 overflow-y-auto break-all rounded-[12px] bg-foreground/[0.045] px-3 py-2.5 font-mono text-[11px] leading-relaxed text-foreground/85 dark:bg-white/[0.06]">
            {snippet || "..."}
          </div>

          <div className="flex flex-wrap gap-1.5 pt-0.5">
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
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!snippet}
            onClick={() => {
              if (!snippet) return;
              playSound("copy", { volume: 0.55 });
              void copy(snippet);
            }}
            className="flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-foreground text-xs font-medium text-background transition-transform hover:scale-[0.985] active:scale-[0.96] disabled:opacity-50"
          >
            {copied ? (
              <Check className="size-3.5" />
            ) : (
              <Copy className="size-3.5" />
            )}
            {copied ? m.common.copied : zh ? "复制代码" : "Copy snippet"}
          </button>
          <button
            type="button"
            disabled={!body}
            onClick={downloadSvg}
            aria-label={zh ? "下载 SVG" : "Download SVG"}
            title={zh ? "下载 SVG" : "Download SVG"}
            className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-foreground/[0.07] text-foreground transition-transform hover:bg-foreground/[0.12] active:scale-[0.95] disabled:opacity-50 dark:bg-white/[0.09] dark:hover:bg-white/[0.14]"
          >
            <Download className="size-4" />
          </button>
        </div>
      }
    />
  );
}
