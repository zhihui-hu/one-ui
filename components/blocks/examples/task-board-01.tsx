"use client";

import { Fragment, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import { Circle, CircleCheck, CircleDot, GripVertical, Plus, Undo2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

type Task = { id: number; name: string; zh: string; owner: string };
type Slot = { column: number; index: number };
type Drag = { task: Task; x: number; y: number; width: number; height: number; dx: number; dy: number; target?: Slot };

const initial: Task[][] = [
  [
    { id: 1, name: "Edit field notes", zh: "编辑实地笔记", owner: "Nora" },
    { id: 2, name: "Choose cover photo", zh: "挑选封面照片", owner: "Leo" },
  ],
  [
    { id: 3, name: "Review city guide", zh: "审阅城市指南", owner: "Eli" },
    { id: 4, name: "Check map labels", zh: "核对地图标注", owner: "Nora" },
  ],
  [{ id: 5, name: "Book print slot", zh: "预约印刷", owner: "Leo" }],
];
const icons = [Circle, CircleDot, CircleCheck];
const limit = 3;

export default function TaskBoard({ isZh = false }: { isZh?: boolean }) {
  const reduced = useReducedMotion();
  const [board, setBoard] = useState(initial);
  const [previous, setPrevious] = useState<Task[][]>();
  const [drag, setDrag] = useState<Drag>();
  const [adding, setAdding] = useState<number>();
  const [message, setMessage] = useState("");
  const columns = useRef(new Map<number, HTMLElement>());
  const handles = useRef(new Map<number, HTMLButtonElement>());
  const nextId = useRef(6);
  const labels = isZh ? ["待处理", "进行中", "已完成"] : ["To do", "In progress", "Done"];
  const name = (task: Task) => isZh ? task.zh : task.name;
  const full = (column: number, task?: Task) => board[column].length >= limit && !(task && board[column].includes(task));
  const reject = (column: number) => {
    setMessage(labels[column] + (isZh ? "已满，请先移出一项。" : " is full. Move a task out first."));
    playSound("dragReject", { volume: 0.55 });
    if (!drag || reduced) return;
    const { x, y, task } = drag;
    requestAnimationFrame(() => {
      const element = handles.current.get(task.id);
      if (!element) return;
      const home = element.getBoundingClientRect();
      element.animate([
        { translate: (x - home.left) + "px " + (y - home.top) + "px", rotate: "-2deg" },
        { translate: "0 0", rotate: "0deg" },
      ], { duration: 330, easing: "cubic-bezier(.22,1.28,.4,1)" });
    });
  };
  const move = (task: Task, { column, index }: Slot) => {
    if (column < 0 || column >= board.length) return;
    if (full(column, task)) return reject(column);
    const next = board.map((list) => list.filter((item) => item !== task));
    const at = Math.max(0, Math.min(index, next[column].length));
    if (board[column][at] === task) return;
    next[column].splice(at, 0, task);
    setPrevious(board);
    setBoard(next);
    setMessage(name(task) + " · " + labels[column] + " · " + (at + 1) + " / " + next[column].length);
    playSound("dragReorder", { volume: 0.55 });
    requestAnimationFrame(() => handles.current.get(task.id)?.focus());
  };
  const locate = (x: number, y: number, task: Task) => {
    for (const [column, node] of columns.current) {
      const rect = node.getBoundingClientRect();
      if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) continue;
      let index = 0;
      for (const other of board[column]) {
        if (other === task) continue;
        const row = handles.current.get(other.id)?.getBoundingClientRect();
        if (row && y > row.top + row.height / 2) index++;
      }
      return { column, index };
    }
  };
  const placeholder = drag && (
    <div aria-hidden className="shrink-0 rounded-xl border border-dashed border-primary/50 bg-primary/10"
      style={{ height: drag.height }} />
  );
  return (
    <section className="@container mx-auto w-full max-w-4xl rounded-3xl border border-border bg-background p-4 text-foreground shadow-sm">
      <header className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold tracking-tight">{isZh ? "城市指南 · 发布看板" : "City guide · Launch board"}</h3>
          <p className="mt-1 text-xs text-muted-foreground">{isZh ? "拖动或用方向键调整任务。每列最多 3 项。" : "Drag or use arrow keys. Up to 3 tasks per column."}</p>
        </div>
        <Button type="button" variant="outline" size="sm" disabled={!previous || !!drag} onClick={() => {
          if (!previous) return;
          setBoard(previous);
          setPrevious(undefined);
          setMessage(isZh ? "已撤销" : "Undone");
          playSound("undo");
        }}><Undo2 aria-hidden />{isZh ? "撤销" : "Undo"}</Button>
      </header>
      <div className="grid gap-2 @[34rem]:grid-cols-3">
        {board.map((tasks, column) => {
          const Icon = icons[column];
          const over = drag?.target?.column === column;
          const refused = over && full(column, drag?.task);
          return (
            <section key={column} ref={(el) => { if (el) columns.current.set(column, el); else columns.current.delete(column); }}
              className={cn("min-w-0 rounded-2xl border border-transparent bg-muted/60 p-2 motion-safe:transition-colors",
                over && "border-primary/30 bg-primary/5", refused && "border-destructive/40 bg-destructive/5")}>
              <div className="flex items-center gap-2 px-1 pb-2">
                <Icon aria-hidden className={cn("size-4", ["text-muted-foreground", "text-primary", "text-emerald-500"][column])} />
                <h4 className="text-xs font-semibold">{labels[column]}</h4>
                <span className={cn("text-xs tabular-nums", refused ? "text-destructive" : "text-muted-foreground")}>{tasks.length}/{limit}</span>
                <Button type="button" className="ml-auto" size="icon-xs" variant="ghost" aria-label={(isZh ? "添加任务到" : "Add to ") + labels[column]}
                  onClick={() => full(column) ? reject(column) : setAdding(column)}><Plus aria-hidden /></Button>
              </div>
              <div className="relative flex flex-col gap-2">
                {tasks.map((task, index) => {
                  const picked = drag?.task === task;
                  const position = index - Number(!!drag && tasks.slice(0, index).includes(drag.task));
                  const marker = !picked && over && !refused && drag?.target?.index === position;
                  return (
                    <Fragment key={task.id}>
                      {marker && placeholder}
                      <motion.button type="button" layout={reduced || picked ? false : "position"}
                        transition={{ layout: { type: "spring", stiffness: 420, damping: 34 } }}
                        ref={(el) => { if (el) handles.current.set(task.id, el); else handles.current.delete(task.id); }}
                        aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown" disabled={!!drag && !picked}
                        className={cn("flex w-full touch-none cursor-grab items-start gap-2 rounded-xl border border-border bg-background p-3 text-left shadow-xs outline-none select-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing",
                          picked ? "absolute opacity-0" : "relative")}
                        onKeyDown={(event) => {
                          if (event.key === "Escape") { setDrag(undefined); return; }
                          if (drag) return;
                          const delta: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 };
                          if (!(event.key in delta)) return;
                          event.preventDefault();
                          if (event.key === "ArrowLeft" || event.key === "ArrowRight") move(task, { column: column + delta[event.key], index });
                          else move(task, { column, index: index + delta[event.key] });
                        }}
                        onPointerDown={(event) => {
                          if (!event.isPrimary || event.button !== 0) return;
                          const rect = event.currentTarget.getBoundingClientRect();
                          event.currentTarget.setPointerCapture(event.pointerId);
                          setDrag({ task, target: { column, index }, width: rect.width, height: rect.height, dx: event.clientX - rect.left, dy: event.clientY - rect.top, x: rect.left, y: rect.top });
                          playSound("dragStart", { volume: 0.4 });
                        }}
                        onPointerMove={(event) => {
                          if (!picked || !drag || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
                          const target = locate(event.clientX, event.clientY, task);
                          if (target && (target.column !== drag.target?.column || target.index !== drag.target?.index)) playSound("dragSnap", { volume: 0.3 });
                          setDrag({ ...drag, x: event.clientX - drag.dx, y: event.clientY - drag.dy, target });
                        }}
                        onPointerUp={(event) => {
                          if (!picked || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
                          const slot = locate(event.clientX, event.clientY, task);
                          if (slot) move(task, slot);
                          setDrag(undefined);
                        }}
                        onLostPointerCapture={() => setDrag(undefined)}>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium [overflow-wrap:anywhere]">{name(task)}</span>
                          <span className="mt-2 block text-xs text-muted-foreground">{task.owner}</span>
                        </span>
                        <GripVertical aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                      </motion.button>
                    </Fragment>
                  );
                })}
                {over && !refused && drag?.target?.index === tasks.filter((t) => t !== drag?.task).length && placeholder}
              </div>
              {adding === column && (
                <form className="mt-2 flex gap-1" onSubmit={(event) => {
                  event.preventDefault();
                  const text = String(new FormData(event.currentTarget).get("title")).trim();
                  if (!text) return;
                  if (full(column)) return reject(column);
                  move({ id: nextId.current++, name: text, zh: text, owner: isZh ? "你" : "You" }, { column, index: tasks.length });
                  setAdding(undefined);
                }}>
                  <input autoFocus name="title" required maxLength={72} aria-label={isZh ? "新任务" : "New task"}
                    onKeyDown={(event) => { if (event.key === "Escape") setAdding(undefined); }}
                    className="h-8 min-w-0 flex-1 rounded-lg border border-input bg-background px-2 text-xs focus-visible:outline-ring" />
                  <Button size="icon-sm" aria-label={isZh ? "添加" : "Add"}><Plus aria-hidden /></Button>
                  <Button type="button" size="icon-sm" variant="ghost" aria-label={isZh ? "取消" : "Cancel"} onClick={() => setAdding(undefined)}><X aria-hidden /></Button>
                </form>
              )}
            </section>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-muted-foreground empty:hidden" role="status">{message}</p>
      {drag && createPortal(
        <div aria-hidden className="pointer-events-none fixed z-[9999] rounded-xl border border-primary/40 bg-background p-3 text-sm font-medium shadow-xl motion-safe:-rotate-2"
          style={{ width: drag.width, left: drag.x, top: drag.y }}>
          {name(drag.task)}
          <span className="mt-2 block text-xs font-normal text-muted-foreground">{drag.task.owner}</span>
        </div>,
        document.body,
      )}
    </section>
  );
}
