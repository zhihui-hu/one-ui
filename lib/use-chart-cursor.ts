"use client";

import { useRef, useState, type HTMLAttributes, type PointerEvent } from "react";
import { playSound } from "@/lib/sounds";

export function useChartCursor(labels: readonly string[], name: string, sound = true) {
  const [pinned, setPinned] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const pointer = useRef<number | null>(null);
  const last = labels.length - 1;
  const clamp = (n: number) => Math.max(0, Math.min(n, last));
  const active = last < 0 || (hover === null && pinned === null) ? null : clamp(hover ?? pinned ?? last);
  const index = active ?? Math.max(last, 0);

  function at(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return clamp(Math.floor(((event.clientX - rect.left) / Math.max(rect.width, 1)) * labels.length));
  }

  function select(next: number | null) {
    if (sound && next !== pinned && next !== null) playSound("softTap", { volume: 0.38 });
    setHover(null);
    setPinned(next);
  }

  const cursor: HTMLAttributes<HTMLDivElement> = {
    dir: "ltr",
    role: "slider",
    tabIndex: last < 0 ? -1 : 0,
    "aria-label": name,
    "aria-valuemin": 1,
    "aria-valuemax": Math.max(1, labels.length),
    "aria-valuenow": index + 1,
    "aria-valuetext": labels[index],
    "aria-disabled": last < 0,
    onPointerDown(event) {
      if (last < 0 || event.button !== 0 || !event.isPrimary) return;
      pointer.current = event.pointerId;
      event.currentTarget.setPointerCapture(event.pointerId);
      setHover(at(event));
    },
    onPointerMove(event) {
      if (last >= 0 && (event.pointerType === "mouse" || pointer.current === event.pointerId)) setHover(at(event));
    },
    onPointerLeave() {
      if (pointer.current === null) setHover(null);
    },
    onPointerUp(event) {
      if (pointer.current !== event.pointerId) return;
      pointer.current = null;
      const next = at(event);
      select(next === pinned ? null : next);
    },
    onLostPointerCapture(event) {
      if (event.pointerId !== pointer.current) return;
      pointer.current = null;
      setHover(null);
    },
    onKeyDown(event) {
      if (last < 0) return;
      let next: number | null;
      switch (event.key) {
        case "Home": next = 0; break;
        case "End": next = last; break;
        case "ArrowLeft":
        case "ArrowDown": next = clamp(index - 1); break;
        case "ArrowRight":
        case "ArrowUp": next = clamp(index + 1); break;
        case "Escape": next = null; break;
        default: return;
      }
      event.preventDefault();
      select(next);
    },
  };

  function reset() {
    setPinned(null);
    setHover(null);
  }

  return { active, index, cursor, reset };
}
