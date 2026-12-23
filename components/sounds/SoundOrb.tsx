"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { SoundName } from "@/lib/sounds";
import { getOrbGradient } from "./sound-visuals";

type SoundOrbProps = {
  name: SoundName;
  size?: number;
  replay?: number;
  still?: boolean;
  draggable?: boolean;
  className?: string;
};

export default function SoundOrb({
  name,
  size = 88,
  replay = 0,
  still = false,
  draggable = false,
  className,
}: SoundOrbProps) {
  const pulseRef = useRef<HTMLSpanElement>(null);
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!replay || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const anim = pulseRef.current?.animate?.(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.09)" },
        { transform: "scale(0.97)" },
        { transform: "scale(1)" },
      ],
      { duration: 340, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    return () => anim?.cancel();
  }, [replay]);

  function onPointerDown(event: React.PointerEvent<HTMLSpanElement>) {
    if (!draggable) return;
    dragStart.current = { x: event.clientX, y: event.clientY };
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: React.PointerEvent<HTMLSpanElement>) {
    if (!draggable || !dragStart.current) return;
    const dx = event.clientX - dragStart.current.x;
    const dy = event.clientY - dragStart.current.y;
    const limit = 26;
    setOffset({
      x: Math.max(-limit, Math.min(limit, dx * 0.45)),
      y: Math.max(-limit, Math.min(limit, dy * 0.45)),
    });
  }

  function onPointerEnd() {
    if (!draggable) return;
    dragStart.current = null;
    setDragging(false);
    setOffset({ x: 0, y: 0 });
  }

  return (
    <span
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      style={{
        width: size,
        height: size,
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${dragging ? 1.05 : 1})`,
      }}
      className={cn(
        "relative inline-block shrink-0 select-none rounded-full",
        draggable && (dragging ? "cursor-grabbing" : "cursor-grab"),
        !dragging && "transition-transform duration-400 ease-[cubic-bezier(0.22,1.16,0.36,1)]",
        className,
      )}
    >
      <span
        ref={pulseRef}
        className="relative block size-full overflow-hidden rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.35)]"
      >
        <span
          aria-hidden
          data-still={still || undefined}
          className="sfx-orb-fill absolute left-1/2 top-1/2 size-[138%] rounded-full"
          style={{ background: getOrbGradient(name) }}
        />
      </span>
    </span>
  );
}
