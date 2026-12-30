"use client";

import { useEffect, useRef, type ComponentProps } from "react";
import { cn } from "@/lib/utils";
import {
  drawScene,
  makeScene,
  sceneNeedsFrame,
  setSceneArtwork,
  triggerScene,
  type ArtworkTheme,
  type EffectKind,
} from "@/lib/effect-scene";

export type { ArtworkTheme, EffectKind } from "@/lib/effect-scene";

export type VisualEffectProps = Omit<ComponentProps<"button">, "children"> & {
  effect: EffectKind;
  intensity?: number;
  speed?: number;
  imageSrc?: string;
  text?: string;
  artwork?: ArtworkTheme;
};

export function VisualEffect({
  effect,
  intensity = 1,
  speed = 1,
  imageSrc,
  text = "STUDIO",
  artwork = "aurora",
  className,
  disabled,
  onPointerMove,
  onPointerLeave,
  onClick,
  ...props
}: VisualEffectProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: 0.5, y: 0.5, active: false });
  const play = useRef<(fromText?: string) => void>(() => {});
  const redraw = useRef(() => {});
  const updateArt = useRef<(theme: ArtworkTheme) => void>(() => {});
  const tuning = useRef({ intensity, speed, text, artwork });
  const prevText = useRef(text);

  useEffect(() => {
    const oldText = prevText.current;
    const textChanged = oldText !== text;
    prevText.current = text;
    tuning.current = { intensity, speed, text, artwork };
    updateArt.current(artwork);
    if (textChanged && effect === "flap-board") {
      play.current(oldText);
    } else {
      redraw.current();
    }
  }, [intensity, speed, text, artwork, effect]);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const scene = makeScene(effect, tuning.current.artwork);
    scene.prevText = tuning.current.text;

    let frame = 0;
    let last = 0;
    let visible = false;
    let clock = 0;
    let age = 10;
    let origin = { x: 0.5, y: 0.5 };
    let alternate = false;

    function draw(now: number) {
      frame = 0;
      if (!visible || document.hidden || !ctx || !el) return;
      const delta = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      const still = reduce.matches || Boolean(disabled);
      const rate = Math.max(0.1, Math.min(tuning.current.speed, 3));
      const amount = Math.max(0, Math.min(tuning.current.intensity, 2));
      clock += still ? 0 : delta * rate;
      age = still ? 10 : age + delta * rate;
      drawScene(ctx, scene, {
        effect,
        time: clock,
        age,
        progress: Math.min(age, 1),
        alternate,
        amount,
        pointer: still ? { x: 0.5, y: 0.5, active: false } : pointer.current,
        origin,
        text: tuning.current.text,
      });
      if (!still && sceneNeedsFrame(scene, effect, clock, age, pointer.current.active)) {
        frame = requestAnimationFrame(draw);
      }
    }

    const schedule = () => {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
    };

    redraw.current = schedule;
    updateArt.current = (theme: ArtworkTheme) => {
      if (scene.artwork !== theme) {
        setSceneArtwork(scene, theme);
        schedule();
      }
    };
    play.current = (fromText?: string) => {
      age = 0;
      alternate = !alternate;
      origin = { x: pointer.current.x, y: pointer.current.y };
      triggerScene(scene, effect, clock, origin, fromText ?? tuning.current.text);
      schedule();
    };

    const resize = new ResizeObserver(() => {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      el.width = Math.max(1, Math.round(el.clientWidth * ratio));
      el.height = Math.max(1, Math.round(el.clientHeight * ratio));
      schedule();
    });

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      last = 0;
      schedule();
    });

    resize.observe(el);
    observer.observe(el);
    reduce.addEventListener("change", schedule);
    document.addEventListener("visibilitychange", schedule);

    const image = new Image();
    if (imageSrc) {
      image.onload = () => {
        scene.image = image;
        schedule();
      };
      image.src = imageSrc;
    }

    return () => {
      play.current = redraw.current = () => {};
      updateArt.current = () => {};
      visible = false;
      image.onload = null;
      cancelAnimationFrame(frame);
      reduce.removeEventListener("change", schedule);
      document.removeEventListener("visibilitychange", schedule);
      resize.disconnect();
      observer.disconnect();
    };
  }, [effect, imageSrc, disabled]);

  return (
    <button
      type="button"
      aria-label={effect}
      {...props}
      disabled={disabled}
      data-slot="visual-effect"
      className={cn(
        "relative block aspect-[16/10] w-full cursor-crosshair overflow-hidden rounded-3xl bg-[#101114] outline-offset-4 disabled:cursor-auto",
        className
      )}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (event.defaultPrevented || disabled) return;
        const box = event.currentTarget.getBoundingClientRect();
        pointer.current = {
          x: (event.clientX - box.left) / box.width,
          y: (event.clientY - box.top) / box.height,
          active: true,
        };
        if (effect === "page-peel") redraw.current();
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        pointer.current.active = false;
        if (effect === "page-peel") redraw.current();
      }}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        const box = event.currentTarget.getBoundingClientRect();
        pointer.current = event.detail
          ? {
              x: (event.clientX - box.left) / box.width,
              y: (event.clientY - box.top) / box.height,
              active: pointer.current.active,
            }
          : { x: 0.5, y: 0.5, active: false };
        play.current();
      }}
    >
      <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
    </button>
  );
}
