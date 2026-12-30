"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentType,
} from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ImagePlus,
  Sparkles,
  X,
} from "lucide-react";
import {
  CatalogStage,
  DemoControls,
  TOOL_BTN,
} from "@/components/catalog/CatalogStage";
import CatalogCodeAccordion from "@/components/catalog/CatalogCodeAccordion";
import { TransitionLink } from "@/components/catalog/RouteTransition";
import InstallCommand from "@/components/Description/InstallCommand";
import { useGallerySettings } from "@/components/galleries/Settings";
import { useI18n } from "@/components/i18n/I18nProvider";
import SoundPills from "@/components/sounds/SoundPills";
import CodeBlock from "@/components/ui/code-block";
import { GlassSlider } from "@/components/ui/glass-slider";
import {
  VisualEffect,
  type EffectKind,
  type VisualEffectProps,
} from "@/components/ui/visual-effect";
import { playSound } from "@/lib/sounds";
import { useClipboard } from "@/lib/use-clipboard";
import { cn } from "@/lib/utils";
import {
  EFFECT_ARTWORKS,
  EFFECT_CATALOG,
  EFFECT_PRESETS,
  FLAP_WORD_PRESETS,
  getEffectMeta,
  type EffectArtwork,
} from "./catalog";

type VisualEffectWithArtwork = ComponentType<
  VisualEffectProps & { artwork?: EffectArtwork }
>;
const EffectCanvas = VisualEffect as VisualEffectWithArtwork;

export default function EffectDetailStage({ slug }: { slug: EffectKind }) {
  const { lang, m, href } = useI18n();
  const zh = lang === "zh";
  const router = useRouter();
  const reduced = useReducedMotion() ?? false;
  const { speed, setSpeed, intensity, setIntensity, text, setText } =
    useGallerySettings();
  const { copied, copy } = useClipboard();

  const item = useMemo(() => getEffectMeta(slug), [slug]);
  const index = EFFECT_CATALOG.findIndex((entry) => entry.slug === slug);
  const prevItem = EFFECT_CATALOG[index - 1];
  const nextItem = EFFECT_CATALOG[index + 1];

  const [revision, setRevision] = useState(0);
  const [playingSlug, setPlayingSlug] = useState<EffectKind | null>(null);
  const [artworkSelection, setArtworkSelection] = useState<{
    slug: EffectKind;
    value: EffectArtwork;
  } | null>(null);
  const [customImageUrl, setCustomImageUrl] = useState<string | null>(null);
  const [customImageName, setCustomImageName] = useState<string | null>(null);

  const playing = playingSlug === item.slug;
  const setPlaying = useCallback(
    (next: boolean) => setPlayingSlug(next ? item.slug : null),
    [item.slug],
  );
  const artwork: EffectArtwork =
    artworkSelection?.slug === item.slug
      ? artworkSelection.value
      : (item.defaults.artwork ?? "dusk");
  const setArtwork = useCallback(
    (value: EffectArtwork) => setArtworkSelection({ slug: item.slug, value }),
    [item.slug],
  );

  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const customUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (customUrlRef.current) {
        URL.revokeObjectURL(customUrlRef.current);
      }
    };
  }, []);

  const triggerEffect = useCallback(() => {
    const button = canvasWrapRef.current?.querySelector<HTMLButtonElement>(
      '[data-slot="visual-effect"]',
    );
    button?.click();
  }, []);

  const handleReset = useCallback(() => {
    setSpeed(item.defaults.speed);
    setIntensity(item.defaults.intensity);
    if (item.supports.text) {
      setText(item.defaults.text ?? "ONE UI");
    }
    if (item.supports.artwork) {
      setArtwork(item.defaults.artwork ?? "dusk");
      if (customUrlRef.current) {
        URL.revokeObjectURL(customUrlRef.current);
        customUrlRef.current = null;
      }
      setCustomImageUrl(null);
      setCustomImageName(null);
    }
    setPlaying(false);
    setRevision((value) => value + 1);
  }, [item, setArtwork, setIntensity, setPlaying, setSpeed, setText]);

  // auto-trigger loop when play mode is active
  useEffect(() => {
    if (!playing) return;
    triggerEffect();
    const timer = window.setInterval(triggerEffect, 1800);
    return () => window.clearInterval(timer);
  }, [playing, triggerEffect]);

  // keyboard shortcuts: arrows to switch effects, space to trigger, r to reset
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === "ArrowLeft" && prevItem) {
        event.preventDefault();
        playSound("tap", { volume: 0.5 });
        router.push(href(prevItem.path));
      } else if (event.key === "ArrowRight" && nextItem) {
        event.preventDefault();
        playSound("tap", { volume: 0.5 });
        router.push(href(nextItem.path));
      } else if (event.key === "r" || event.key === "R") {
        event.preventDefault();
        playSound("reset", { volume: 0.6 });
        handleReset();
      } else if (event.key === " " && target?.tagName !== "BUTTON") {
        event.preventDefault();
        playSound("softTap", { volume: 0.45 });
        triggerEffect();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleReset, href, nextItem, prevItem, router, triggerEffect]);

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (customUrlRef.current) {
      URL.revokeObjectURL(customUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    customUrlRef.current = url;
    setCustomImageUrl(url);
    setCustomImageName(file.name);
    playSound("pop", { volume: 0.45 });
    event.target.value = "";
  };

  const clearCustomImage = () => {
    if (customUrlRef.current) {
      URL.revokeObjectURL(customUrlRef.current);
      customUrlRef.current = null;
    }
    setCustomImageUrl(null);
    setCustomImageName(null);
    playSound("close", { volume: 0.45 });
  };

  const title = item.label[lang];
  const categoryLabel = item.categoryLabel[lang];

  const usage = useMemo(() => {
    const attrs: string[] = [`effect="${item.slug}"`];
    if (speed !== 1) attrs.push(`speed={${Number(speed.toFixed(2))}}`);
    if (item.supports.intensity && intensity !== 1) {
      attrs.push(`intensity={${Number(intensity.toFixed(2))}}`);
    }
    if (item.supports.text) {
      attrs.push(`text=${JSON.stringify(text)}`);
    }
    if (item.supports.artwork) {
      if (customImageUrl) {
        attrs.push(`imageSrc="/your-photo.jpg"`);
      } else if (artwork !== "dusk") {
        attrs.push(`artwork="${artwork}"`);
      }
    }
    return `import { VisualEffect } from "@/components/ui/visual-effect"

export function Demo() {
  return (
    <VisualEffect ${attrs.join(" ")} />
  )
}`;
  }, [artwork, customImageUrl, intensity, item, speed, text]);

  const howItWorks = `${item.description[lang]} ${item.interactionHint[lang]}`;

  return (
    <CatalogStage
      backHref={href("/effects")}
      backLabel={zh ? "返回动效库" : "All effects"}
      transitionKey={`effect:${item.slug}`}
      registry="visual-effect"
      panelCategory={`${categoryLabel} · ${item.slug}`}
      panelTitle={title}
      panelSize="wide"
      stageClassName="p-0"
      stageContent={
        <div className="sfx-view-in no-scrollbar relative flex size-full flex-col items-center justify-center overflow-auto px-4 pb-16 pt-16 md:px-10">
          <motion.div
            ref={canvasWrapRef}
            key={`${item.slug}-${revision}`}
            data-vt-hero={`effect:${item.slug}`}
            style={{ viewTransitionName: "vt-hero" }}
            initial={reduced ? false : { opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={
              reduced
                ? { duration: 0 }
                : { type: "spring", stiffness: 320, damping: 28, mass: 0.85 }
            }
            className="w-full max-w-4xl rounded-[32px] bg-background/70 p-2 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.35)] ring-1 ring-black/[0.06] [corner-shape:squircle] dark:bg-white/[0.04] dark:ring-white/[0.1]"
          >
            <EffectCanvas
              effect={item.slug}
              speed={speed}
              intensity={intensity}
              text={item.supports.text ? text : undefined}
              artwork={item.supports.artwork ? artwork : undefined}
              imageSrc={item.supports.artwork ? (customImageUrl ?? undefined) : undefined}
              aria-label={zh ? `${title}，点击互动` : `${title}, click to interact`}
              className="rounded-[24px] [corner-shape:squircle]"
            />
          </motion.div>

          <div className="mt-4 inline-flex max-w-full items-center gap-2 rounded-full border border-black/[0.06] bg-white/80 px-3.5 py-1.5 text-xs text-muted-foreground shadow-2xs backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.06]">
            <Sparkles className="size-3.5 shrink-0 text-foreground/70" />
            <span className="truncate">{item.interactionHint[lang]}</span>
          </div>
        </div>
      }
      codeContent={
        <CatalogCodeAccordion
          key={`effect-code-${item.slug}`}
          name={title}
          description={item.description[lang]}
          registry="visual-effect"
          usage={usage}
          howItWorks={howItWorks}
          defaultSection="usage"
        />
      }
      stageFooter={
        <DemoControls
          playing={playing}
          onPlayingChange={setPlaying}
          onReset={handleReset}
          resetLabel={zh ? "重置参数" : "Reset parameters"}
        >
          {prevItem && (
            <TransitionLink
              href={href(prevItem.path)}
              aria-label={zh ? "上一个动效" : "Previous effect"}
              title={
                zh
                  ? `上一个 · ${prevItem.label.zh}`
                  : `Previous · ${prevItem.label.en}`
              }
              onClick={() => playSound("tap", { volume: 0.5 })}
              className={TOOL_BTN}
            >
              <ChevronLeft className="size-4" />
            </TransitionLink>
          )}
          {nextItem && (
            <TransitionLink
              href={href(nextItem.path)}
              aria-label={zh ? "下一个动效" : "Next effect"}
              title={
                zh
                  ? `下一个 · ${nextItem.label.zh}`
                  : `Next · ${nextItem.label.en}`
              }
              onClick={() => playSound("tap", { volume: 0.5 })}
              className={TOOL_BTN}
            >
              <ChevronRight className="size-4" />
            </TransitionLink>
          )}
          <button
            type="button"
            onClick={() => {
              playSound("softTap", { volume: 0.5 });
              triggerEffect();
            }}
            aria-label={zh ? "触发动效" : "Trigger effect"}
            title={zh ? "触发动效 (Space)" : "Trigger effect (Space)"}
            className={TOOL_BTN}
          >
            <Sparkles className="size-3.5" />
          </button>
        </DemoControls>
      }
      panelContent={
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center rounded-full bg-background px-3 py-1 text-[11px] font-medium text-foreground shadow-2xs ring-1 ring-foreground/[0.06]">
              {categoryLabel}
            </span>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {item.description[lang]}
            </p>
          </div>

          <section className="space-y-5 rounded-[26px] bg-background/85 p-5 shadow-2xs ring-1 ring-foreground/[0.05] [corner-shape:squircle] dark:bg-white/[0.04]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-foreground">
                {zh ? "实时参数" : "Live Controls"}
              </h3>
              <div className="flex flex-wrap items-center gap-1.5">
                {EFFECT_PRESETS.map((preset) => {
                  const active =
                    Math.abs(speed - preset.speed) < 0.01 &&
                    (!item.supports.intensity ||
                      Math.abs(intensity - preset.intensity) < 0.01);
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        playSound("softTap", { volume: 0.45 });
                        setSpeed(preset.speed);
                        if (item.supports.intensity) {
                          setIntensity(preset.intensity);
                        }
                      }}
                      className={cn(
                        "h-7 cursor-pointer rounded-full px-3 text-[11px] font-medium transition-all duration-150 active:scale-95",
                        active
                          ? "bg-foreground text-background"
                          : "bg-foreground/[0.05] text-foreground/75 hover:bg-foreground/[0.09] dark:bg-white/[0.07] dark:hover:bg-white/[0.12]",
                      )}
                    >
                      {preset.label[lang]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {zh ? "速度" : "Speed"}
                  </span>
                  <output className="font-mono text-[11px] font-medium tabular-nums text-foreground">
                    {speed.toFixed(2)}×
                  </output>
                </div>
                <GlassSlider
                  aria-label={zh ? "速度" : "Speed"}
                  min={0.25}
                  max={2}
                  step={0.05}
                  value={speed}
                  onValueChange={setSpeed}
                />
              </div>

              {item.supports.intensity && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      {zh ? "强度" : "Intensity"}
                    </span>
                    <output className="font-mono text-[11px] font-medium tabular-nums text-foreground">
                      {intensity.toFixed(2)}
                    </output>
                  </div>
                  <GlassSlider
                    aria-label={zh ? "强度" : "Intensity"}
                    min={0.1}
                    max={2}
                    step={0.05}
                    value={intensity}
                    onValueChange={setIntensity}
                  />
                </div>
              )}
            </div>

            {item.supports.text && (
              <div className="space-y-3 border-t border-foreground/[0.07] pt-4">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <label
                    htmlFor="flap-board-text"
                    className="font-medium text-muted-foreground"
                  >
                    {zh ? "翻牌文字" : "Board text"}
                  </label>
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    {text.length}/9
                  </span>
                </div>
                <input
                  id="flap-board-text"
                  type="text"
                  value={text}
                  maxLength={9}
                  onChange={(event) => {
                    setText(event.target.value.toUpperCase());
                    window.requestAnimationFrame(triggerEffect);
                  }}
                  placeholder="ONE UI"
                  className="h-10 w-full rounded-xl border border-foreground/[0.08] bg-foreground/[0.03] px-3.5 font-mono text-sm font-semibold tracking-[0.2em] uppercase text-foreground outline-none transition-colors focus:border-foreground/25 focus:bg-background dark:bg-white/[0.04]"
                />
                <div className="flex flex-wrap items-center gap-1.5">
                  {FLAP_WORD_PRESETS.map((word) => {
                    const active = text.trim().toUpperCase() === word;
                    return (
                      <button
                        key={word}
                        type="button"
                        onClick={() => {
                          playSound("clack", { volume: 0.45 });
                          setText(word);
                          window.requestAnimationFrame(triggerEffect);
                        }}
                        className={cn(
                          "h-7 cursor-pointer rounded-full px-3 font-mono text-[11px] font-medium tracking-wider transition-all duration-150 active:scale-95",
                          active
                            ? "bg-foreground text-background"
                            : "bg-foreground/[0.05] text-foreground/80 hover:bg-foreground/[0.09] dark:bg-white/[0.07]",
                        )}
                      >
                        {word}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {item.supports.artwork && (
              <div className="space-y-3 border-t border-foreground/[0.07] pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    {zh ? "画面主题" : "Artwork"}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {EFFECT_ARTWORKS.map((theme) => {
                      const active = !customImageUrl && artwork === theme.id;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            playSound("softTap", { volume: 0.45 });
                            if (customImageUrl) clearCustomImage();
                            setArtwork(theme.id);
                          }}
                          className={cn(
                            "inline-flex h-8 cursor-pointer items-center gap-2 rounded-full pl-2 pr-3 text-xs font-medium transition-all duration-150 active:scale-95",
                            active
                              ? "bg-foreground text-background"
                              : "bg-foreground/[0.05] text-foreground/80 hover:bg-foreground/[0.09] dark:bg-white/[0.07]",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className="size-3.5 rounded-full ring-1 ring-black/15"
                            style={{ background: theme.swatch }}
                          />
                          <span>{theme.label[lang]}</span>
                        </button>
                      );
                    })}

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="sr-only"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className={cn(
                        "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-all duration-150 active:scale-95",
                        customImageUrl
                          ? "bg-foreground text-background"
                          : "bg-foreground/[0.05] text-foreground/80 hover:bg-foreground/[0.09] dark:bg-white/[0.07]",
                      )}
                    >
                      <ImagePlus className="size-3.5" />
                      <span>{zh ? "上传图片" : "Upload photo"}</span>
                    </button>

                    {customImageUrl && (
                      <button
                        type="button"
                        onClick={clearCustomImage}
                        aria-label={zh ? "清除自定义图片" : "Clear custom image"}
                        title={customImageName ?? undefined}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-foreground/[0.07] px-2.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <span className="max-w-28 truncate">
                          {customImageName}
                        </span>
                        <X className="size-3 shrink-0" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </section>

          <section className="space-y-2.5 border-t border-foreground/8 pt-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-foreground">
                {zh ? "实时用法" : "Live Usage"}
              </h3>
              <button
                type="button"
                onClick={() => {
                  playSound("copy", { volume: 0.5 });
                  void copy(usage);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-background px-3 py-1 text-[11px] font-medium text-foreground shadow-2xs transition-transform hover:scale-95 active:scale-90"
              >
                {copied ? (
                  <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="size-3" />
                )}
                {copied ? m.common.copied : zh ? "复制 JSX" : "Copy JSX"}
              </button>
            </div>
            <div className="overflow-hidden rounded-2xl bg-background/85 p-3 ring-1 ring-foreground/[0.05] dark:bg-white/[0.04]">
              <CodeBlock
                code={usage}
                language="tsx"
                showFrame={false}
                className="w-full"
              />
            </div>
          </section>

          <section className="space-y-2.5 border-t border-foreground/8 pt-5">
            <h3 className="text-xs font-semibold text-foreground">
              {m.docs.sections.installation}
            </h3>
            <InstallCommand item={{ registry: "visual-effect" }} />
          </section>

          <section className="border-t border-foreground/8 pt-5">
            <SoundPills sounds={item.sounds} />
          </section>
        </div>
      }
      panelFooter={
        <button
          type="button"
          onClick={() => {
            playSound("copy", { volume: 0.5 });
            void copy(usage);
          }}
          className="flex h-10 w-fit cursor-pointer items-center justify-center gap-2 rounded-full bg-foreground px-5 text-xs font-medium text-background transition-transform hover:scale-[0.985] active:scale-[0.96]"
        >
          {copied ? (
            <Check className="size-3.5" />
          ) : (
            <Copy className="size-3.5" />
          )}
          {copied ? m.common.copied : zh ? "复制组件示例" : "Copy example"}
        </button>
      }
    />
  );
}
