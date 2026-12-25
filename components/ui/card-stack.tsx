"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

export type StackCard = { id: string; label: string; content: React.ReactNode };
export type CardStackProps = Omit<React.ComponentProps<"div">, "children"> & {
  cards: readonly StackCard[];
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  sound?: boolean;
};

export function CardStack({
  cards,
  index,
  defaultIndex = 0,
  onIndexChange,
  sound = true,
  className,
  "aria-label": label = "Next card",
  ...props
}: CardStackProps) {
  const reduced = useReducedMotion();
  const [local, setLocal] = React.useState(defaultIndex);
  const [entered, setEntered] = React.useState(false);

  React.useEffect(() => {
    const timer = window.setTimeout(() => setEntered(true), 500);
    return () => window.clearTimeout(timer);
  }, []);
  const count = cards.length;
  const current = Math.min(count - 1, Math.max(0, index ?? local));
  const top = cards[current];
  const gesture = React.useRef({ x: 0, y: 0, dragged: false, handled: false });
  const [flight, setFlight] = React.useState<{ id: string; side: number; speed: number; target: number }>();
  const visible = Math.min(4, count);
  const ordered = Array.from({ length: visible }, (_, i) => cards[(current + i) % count]);
  const outgoing = !reduced && flight?.target === current ? cards.find((card) => card.id === flight.id) : undefined;
  if (outgoing && !ordered.includes(outgoing)) ordered.push(outgoing);

  function cycle(direction: number, velocity = 0) {
    if (count < 2) return;
    setEntered(true);
    const next = (current + direction + count) % count;
    if (!reduced) setFlight({ id: top.id, side: -direction, speed: Math.min(1, Math.abs(velocity) / 1400), target: next });
    if (index === undefined) setLocal(next);
    if (sound) playSound("cardPlace", { volume: 0.65 });
    onIndexChange?.(next);
  }

  return (
    <div {...props} data-slot="card-stack" className={cn("relative mx-auto aspect-[420/340] w-full max-w-[420px] select-none [perspective:1100px]", className)}>
      {top && (
        <div className="absolute top-1/2 left-1/2 aspect-[212/264] w-[51%] -translate-1/2 [transform-style:preserve-3d]">
          {ordered.map((card, i) => {
            const start = -(visible - 1) * 7;
            const x = start + i * 14 + "%";
            const y = 10 - i * 6 + "%";
            const scale = 1 - 0.045 * i;
            const throwCard = card === outgoing ? flight : undefined;
            const side = throwCard?.side ?? 0;
            const speed = throwCard?.speed ?? 0;
            const duration = 0.56 - speed * 0.19;
            return (
              <motion.div
                key={card.id}
                aria-hidden
                initial={
                  reduced
                    ? false
                    : outgoing
                      ? { x: start + visible * 14 + "%", y: "-14%", scale: 0.8, opacity: 0, rotateY: -18, skewY: 5 }
                      : { x: start + i * 6 + "%", y: 28 - i * 4 + "%", scale: scale * 0.88, opacity: 0, rotateY: -10, skewY: 5 }
                }
                animate={throwCard ? {
                  x: [start + "%", side * (72 + speed * 34) + "%", x],
                  y: ["10%", -7 - speed * 16 + "%", y],
                  rotate: [0, side * (11 + speed * 16), 0],
                  rotateY: [-18, side * (28 + speed * 12), -18],
                  skewY: 5,
                  scale: [1, 1.03, scale],
                  opacity: [1, 1, i >= visible ? 0 : 1],
                  zIndex: [5, 5, 4 - i, 4 - i],
                } : { x, y, scale, rotate: 0, rotateY: -18, skewY: 5, zIndex: 4 - i, opacity: 1 }}
                transition={reduced ? { duration: 0 } : throwCard ? {
                  type: "tween", duration, times: [0, 0.4, 1], ease: "easeInOut",
                  zIndex: { duration, times: [0, 0.4, 0.41, 1] },
                } : { type: "spring", stiffness: 320, damping: 29, mass: 0.9, delay: entered ? 0 : i * 0.065, zIndex: { duration: 0 } }}
                onAnimationComplete={() => {
                  if (throwCard) setFlight((pending) => pending === throwCard ? undefined : pending);
                }}
                className={cn("absolute inset-0 drop-shadow-[0_10px_22px_rgba(0,0,0,0.12)]", throwCard && "pointer-events-none")}
                whileHover={i === 0 && !reduced ? { scale: 1.02 } : undefined}
                whileTap={i === 0 && !reduced ? { scale: 0.98 } : undefined}
              >
                <motion.div
                  className={cn("size-full touch-pan-y", count > 1 && "cursor-pointer", i === 0 && count > 1 && !reduced && "cursor-grab active:cursor-grabbing")}
                  drag={i === 0 && count > 1 ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={reduced ? 0 : 0.45}
                  dragMomentum={false}
                  onPointerDown={(event) => {
                    if (!event.isPrimary || event.button !== 0) return;
                    gesture.current = { x: event.clientX, y: event.clientY, dragged: false, handled: false };
                  }}
                  onPointerMove={(event) => {
                    if (!event.isPrimary || !event.buttons) return;
                    const press = gesture.current;
                    if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > 4) press.dragged = true;
                  }}
                  onDragStart={() => { gesture.current.dragged = true; }}
                  onDragEnd={(event, { offset, velocity }) => {
                    if (gesture.current.handled) return;
                    gesture.current.handled = true;
                    if (event.type.endsWith("cancel")) return;
                    const flick = Math.abs(velocity.x) > 300;
                    if (!flick && Math.abs(offset.x) <= 50) return;
                    cycle((flick ? velocity.x : offset.x) < 0 ? 1 : -1, velocity.x);
                  }}
                  onClick={() => {
                    if (gesture.current.dragged || gesture.current.handled) return;
                    gesture.current.handled = true;
                    cycle(1);
                  }}
                >
                  <div inert className="pointer-events-none size-full">{card.content}</div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      )}
      {top && (
        <button
          type="button"
          disabled={count < 2}
          aria-label={label + ", " + top.label + ", " + (current + 1) + "/" + count}
          className="pointer-events-none absolute inset-1 rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => cycle(1)}
          onKeyDown={(event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            cycle(event.key === "ArrowLeft" ? -1 : 1);
          }}
        />
      )}
    </div>
  );
}
