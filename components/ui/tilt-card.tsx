"use client";

import * as React from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

export type TiltCardProps = Omit<React.ComponentProps<"div">, "children"> & {
  front: React.ReactNode;
  back?: React.ReactNode;
  flipped?: boolean;
  defaultFlipped?: boolean;
  onFlippedChange?: (flipped: boolean) => void;
  tilt?: number;
  sound?: boolean;
};

export function TiltCard({
  front,
  back,
  flipped,
  defaultFlipped = false,
  onFlippedChange,
  tilt = 10,
  sound = true,
  className,
  onPointerMove,
  onPointerLeave,
  "aria-label": label = "Flip card",
  ...props
}: TiltCardProps) {
  const reduced = useReducedMotion();
  const [local, setLocal] = React.useState(defaultFlipped);
  const reversed = back != null && (flipped ?? local);
  const x = useSpring(0, { stiffness: 260, damping: 24 });
  const y = useSpring(0, { stiffness: 260, damping: 24 });
  const sx = useMotionValue(50);
  const sy = useMotionValue(30);
  const sheen = useMotionTemplate`radial-gradient(circle at ${sx}% ${sy}%, rgba(255,255,255,0.62), rgba(255,255,255,0.16) 28%, transparent 64%)`;

  return (
    <div
      {...props}
      data-slot="tilt-card"
      className={cn("relative aspect-[1.586] w-full rounded-3xl [perspective:1000px]", className)}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (reduced || event.defaultPrevented || event.pointerType === "touch") return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        x.set((0.5 - py) * 1.8 * tilt);
        y.set((px - 0.5) * 2 * tilt);
        sx.set(px * 100);
        sy.set(py * 100);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        x.set(0);
        y.set(0);
        sx.set(50);
        sy.set(30);
      }}
    >
      <motion.div
        className="size-full rounded-[inherit] [transform-style:preserve-3d]"
        style={reduced ? undefined : { rotateX: x, rotateY: y }}
      >
        <motion.div
          initial={false}
          animate={{ rotateY: reversed ? 180 : 0 }}
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 220, damping: 24 }}
          className="relative size-full rounded-[inherit] [transform-style:preserve-3d]"
        >
          {[front, back].map((face, i) => face != null && (
            <div key={i} aria-hidden={reversed !== !!i} inert={reversed !== !!i}
              className="absolute inset-0 overflow-hidden rounded-[inherit] [backface-visibility:hidden]"
              style={{ transform: i ? "rotateY(180deg) translateZ(1px)" : "translateZ(1px)" }}
            >
              {face}
              {!reduced && <motion.div aria-hidden style={{ background: sheen }} className="pointer-events-none absolute inset-0 mix-blend-overlay" />}
            </div>
          ))}
        </motion.div>
      </motion.div>
      {back != null && (
        <button
          type="button"
          aria-label={label}
          aria-pressed={reversed}
          className="absolute inset-0 size-full cursor-pointer rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => {
            if (sound) playSound("glint", { volume: 0.65 });
            if (flipped === undefined) setLocal(!reversed);
            onFlippedChange?.(!reversed);
          }}
        />
      )}
    </div>
  );
}
