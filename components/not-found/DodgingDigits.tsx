"use client";

import { useRef } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  type MotionValue,
} from "motion/react";
import { cn } from "@/lib/utils";

const RADIUS = 240;
const PUSH = 80;
const TILT = 14;
const STROKE = "0.02em";
const SPRING = { stiffness: 260, damping: 18, mass: 0.6 } as const;

export type DigitPointer = { x: number; y: number } | null;

type DigitProps = {
  pointer: MotionValue<DigitPointer>;
  outlined: boolean;
};

function DodgingDigit({
  char,
  accent,
  outlined,
  pointer,
}: DigitProps & { char: string; accent: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const x = useSpring(0, SPRING);
  const y = useSpring(0, SPRING);
  const rotate = useSpring(0, SPRING);
  const reduceMotion = useReducedMotion();

  useMotionValueEvent(pointer, "change", (point) => {
    const el = ref.current;
    if (!point || !el?.offsetHeight || reduceMotion) {
      x.set(0);
      y.set(0);
      rotate.set(0);
      return;
    }

    // measure the stationary wrapper so scaled previews keep a stable center
    const rect = el.getBoundingClientRect();
    const scale = rect.height / el.offsetHeight || 1;
    const dx = (rect.left + rect.width / 2 - point.x) / scale;
    const dy = (rect.top + rect.height / 2 - point.y) / scale;
    const distance = Math.hypot(dx, dy);
    const size = Math.min(1, el.offsetHeight / 160);
    const force = Math.max(0, 1 - distance / (RADIUS * size));
    const push = (PUSH * size * force) / (distance || 1);
    x.set(dx * push);
    y.set(dy * push);
    rotate.set(-Math.sign(dx) * TILT * force);
  });

  return (
    <span ref={ref}>
      <motion.span
        style={{
          x,
          y,
          rotate,
          WebkitTextFillColor: outlined ? "transparent" : "currentColor",
          WebkitTextStrokeColor: "currentColor",
          WebkitTextStrokeWidth: outlined ? STROKE : 0,
          transition: reduceMotion
            ? "none"
            : "-webkit-text-fill-color 260ms ease-out",
        }}
        className={cn(
          "inline-block",
          accent ? "text-accent-foreground" : "text-black dark:text-white",
        )}
      >
        {char}
      </motion.span>
    </span>
  );
}

export default function DodgingDigits({
  digits,
  accentIndex,
  ...props
}: DigitProps & { digits: string; accentIndex?: number }) {
  return (
    <span aria-hidden className="flex select-none">
      {[...digits].map((digit, index) => (
        <DodgingDigit
          key={index}
          char={digit}
          accent={index === accentIndex}
          {...props}
        />
      ))}
    </span>
  );
}
