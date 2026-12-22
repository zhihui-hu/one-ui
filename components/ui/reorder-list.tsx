"use client";

import { useRef, useState, type ComponentProps, type ReactNode } from "react";
import { GripVertical } from "lucide-react";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

export type ReorderItem = { id: string; label: string };
export type ReorderListProps<T extends ReorderItem> = Omit<ComponentProps<"div">, "children" | "lang"> & {
  items?: T[];
  defaultItems?: T[];
  onItemsChange?: (items: T[]) => void;
  renderItem?: (item: T) => ReactNode;
  lang?: "en" | "zh";
};

export function ReorderList<T extends ReorderItem>({
  items, defaultItems = [], onItemsChange, renderItem, lang = "en", className, ...props
}: ReorderListProps<T>) {
  const [local, setLocal] = useState(defaultItems);
  const current = items ?? local;
  const rows = useRef(new Map<string, HTMLLIElement>());
  const [drag, setDrag] = useState<{ id: string; y: number; delta: number; to: number }>();
  const [message, setMessage] = useState("");
  const zh = lang === "zh";
  const move = (from: number, to: number) => {
    if (to < 0 || to >= current.length || from === to || from < 0) return;
    const next = [...current];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    if (!items) setLocal(next);
    onItemsChange?.(next);
    requestAnimationFrame(() => rows.current.get(item.id)?.querySelector("button")?.focus());
    setMessage(item.label + (zh ? " 移至 " : " moved to ") + (to + 1) + " / " + next.length);
    playSound("dragReorder", { volume: 0.55 });
  };
  const source = current.findIndex((item) => item.id === drag?.id);

  return (
    <div {...props} data-slot="reorder-list" lang={lang} className={cn("w-full text-sm text-foreground", className)}>
      <ol className="space-y-1.5">
        {current.map((item, index) => {
          const picked = item.id === drag?.id;
          return (
            <li key={item.id} ref={(el) => { if (el) rows.current.set(item.id, el); else rows.current.delete(item.id); }}
              className={cn("relative flex items-center gap-2 rounded-2xl border border-border bg-background p-2 shadow-xs motion-safe:transition-shadow",
                picked && "z-10 border-primary/40 shadow-lg",
                drag && !picked && drag.to === index && (source < index ? "border-b-primary" : "border-t-primary"))}
              style={picked && drag ? { transform: "translateY(" + drag.delta + "px)" } : undefined}>
              <button type="button" aria-label={(zh ? "调整顺序 " : "Reorder ") + item.label}
                aria-keyshortcuts="ArrowUp ArrowDown Home End"
                disabled={current.length < 2} title={zh ? "拖动或按上下键排序" : "Drag or use the arrow keys"}
                className="grid size-8 shrink-0 touch-none cursor-grab place-items-center rounded-xl text-muted-foreground hover:bg-muted focus-visible:outline-ring active:cursor-grabbing disabled:cursor-default"
                onPointerDown={(event) => {
                  if (!event.isPrimary || event.button !== 0) return;
                  event.currentTarget.setPointerCapture(event.pointerId);
                  setDrag({ id: item.id, y: event.clientY, delta: 0, to: index });
                  playSound("dragStart", { volume: 0.4 });
                }}
                onPointerMove={(event) => {
                  if (!drag || !picked || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
                  let to = index;
                  for (let i = 0; i < current.length; i++) {
                    if (i === index) continue;
                    const rect = rows.current.get(current[i].id)?.getBoundingClientRect();
                    if (!rect) continue;
                    const middle = rect.top + rect.height / 2;
                    if (i < index && event.clientY < middle) { to = i; break; }
                    if (i > index && event.clientY > middle) to = i;
                  }
                  if (drag.to !== to) playSound("dragSnap", { volume: 0.3 });
                  setDrag({ ...drag, to, delta: event.clientY - drag.y });
                }}
                onPointerUp={(event) => {
                  if (!drag || !picked || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
                  move(index, drag.to);
                  setDrag(undefined);
                }}
                onLostPointerCapture={() => setDrag(undefined)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") { setDrag(undefined); return; }
                  if (drag) return;
                  const targets: Record<string, number> = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: current.length - 1 };
                  if (!(event.key in targets)) return;
                  event.preventDefault();
                  move(index, targets[event.key]);
                }}>
                <GripVertical aria-hidden className="size-4" />
              </button>
              <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">{renderItem ? renderItem(item) : item.label}</div>
            </li>
          );
        })}
      </ol>
      <span role="status" className="sr-only">{message}</span>
    </div>
  );
}
