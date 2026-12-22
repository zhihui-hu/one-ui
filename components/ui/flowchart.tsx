"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  motion,
  useDragControls,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { ChevronDown, GripVertical, Zap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type FlowchartField = {
  id: string;
  label: string;
  values: readonly string[];
};

export type FlowchartCondition = {
  field: string;
  value: string;
};

const LABELS = {
  trigger: "Trigger",
  condition: "If / Else",
  first: "If",
  next: "and",
  operator: "is",
  field: "Field",
  value: "Value",
  empty: "No conditions",
};

export type FlowchartLabels = typeof LABELS;

const ZH_LABELS: FlowchartLabels = {
  trigger: "触发器",
  condition: "条件分支",
  first: "如果",
  next: "并且",
  operator: "是",
  field: "条件字段",
  value: "条件值",
  empty: "暂无条件",
};

export type FlowchartProps = Omit<
  ComponentProps<"div">,
  "children" | "defaultValue" | "lang" | "onChange"
> & {
  lang?: "en" | "zh";
  trigger: {
    title: string;
    description?: string;
    source: string;
    icon?: ReactNode;
  };
  fields: readonly FlowchartField[];
  value?: readonly FlowchartCondition[];
  defaultValue?: readonly FlowchartCondition[];
  onValueChange?: (conditions: FlowchartCondition[]) => void;
  labels?: Partial<FlowchartLabels>;
};

const GAP = 64;
const BADGE_SPACE = 30;

function useStepPosition() {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const controls = useDragControls();

  const move = useCallback(
    (left: number, top: number) => {
      const card = ref.current;
      const canvas = card?.parentElement;
      if (!card || !canvas) return;
      const right = canvas.clientWidth - card.offsetLeft - card.offsetWidth;
      const bottom = canvas.clientHeight - card.offsetTop - card.offsetHeight;
      x.set(Math.max(-card.offsetLeft, Math.min(left, right)));
      y.set(Math.max(-card.offsetTop, Math.min(top, bottom)));
    },
    [x, y],
  );

  useEffect(() => {
    const card = ref.current;
    if (!card?.parentElement) return;
    const observer = new ResizeObserver(() => move(x.get(), y.get()));
    observer.observe(card);
    observer.observe(card.parentElement);
    return () => observer.disconnect();
  }, [move, x, y]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target instanceof HTMLSelectElement) return;
    const step = event.shiftKey ? 24 : 8;
    switch (event.key) {
      case "ArrowLeft":
        move(x.get() - step, y.get());
        break;
      case "ArrowRight":
        move(x.get() + step, y.get());
        break;
      case "ArrowUp":
        move(x.get(), y.get() - step);
        break;
      case "ArrowDown":
        move(x.get(), y.get() + step);
        break;
      case "Home":
        move(0, 0);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  return {
    ref,
    style: { x, y },
    dragControls: controls,
    onKeyDown,
    onPointerDown(event: PointerEvent<HTMLDivElement>) {
      if (event.button !== 0 || event.target instanceof HTMLSelectElement) return;
      controls.start(event);
    },
  };
}

function Choice<T extends { id: string; label: string }>({
  label,
  value,
  options,
  onChange,
  dot = false,
}: {
  label: string;
  value: string;
  options: readonly T[];
  onChange: (option: T) => void;
  dot?: boolean;
}) {
  return (
    <span className="relative inline-flex min-h-6 min-w-0 max-w-full items-center gap-1 rounded-md bg-secondary px-1.5 py-1 text-xs font-medium text-foreground focus-within:bg-accent focus-within:text-accent-foreground focus-within:ring-2 focus-within:ring-ring/60 hover:bg-accent hover:text-accent-foreground motion-safe:transition-colors">
      {dot && <span className="size-1.5 shrink-0 rounded-full bg-primary" />}
      <span aria-hidden className="min-w-0 wrap-anywhere">
        {options.find((option) => option.id === value)?.label}
      </span>
      <ChevronDown aria-hidden className="size-3 shrink-0 text-muted-foreground" />
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(options[event.target.selectedIndex])}
        className="absolute inset-0 size-full cursor-pointer opacity-0 dark:scheme-dark"
      >
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </span>
  );
}

const BADGE =
  "inline-flex h-6 max-w-full items-center truncate rounded-md bg-accent px-2 text-[11.5px] font-medium text-accent-foreground";

// a separate svg clip would cut through the border at the corners
const CARD_STYLE = { padding: 0, clipPath: "none", overflow: "hidden" } as const;

function stepCardClass(active: boolean) {
  return cn(
    "w-full rounded-[inherit] border-2 [corner-shape:inherit] motion-safe:transition-colors",
    active ? "border-primary/75" : "border-transparent hover:border-primary/30",
  );
}

export function Flowchart({
  lang = "en",
  trigger,
  fields,
  value,
  defaultValue,
  onValueChange,
  labels,
  className,
  ...props
}: FlowchartProps) {
  const t = { ...(lang === "zh" ? ZH_LABELS : LABELS), ...labels };
  const available = fields.filter((field) => field.values.length > 0);
  const [internal, setInternal] = useState(defaultValue);
  const conditions =
    value ??
    internal ??
    available.map((field) => ({ field: field.id, value: field.values[0] }));
  const rows = conditions.flatMap((rule) => {
    const field = available.find((item) => item.id === rule.field);
    if (!field) return [];
    const selected = field.values.includes(rule.value)
      ? rule.value
      : field.values[0];
    return [{ field, selected }];
  });
  const canvas = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<"trigger" | "condition" | null>(null);
  const reduced = useReducedMotion();
  const start = useStepPosition();
  const end = useStepPosition();
  const connector = useTransform(() => {
    const x1 = 1 + start.style.x.get();
    const y1 = start.style.y.get();
    const x2 = 1 + end.style.x.get();
    const y2 = GAP + BADGE_SPACE + end.style.y.get();
    const bend = Math.max(32, Math.abs(y2 - y1) * 0.55);
    return `M${x1} ${y1} C${x1} ${y1 + bend} ${x2} ${y2 - bend} ${x2} ${y2}`;
  });
  const drag = {
    drag: true,
    dragConstraints: canvas,
    dragListener: false,
    dragElastic: 0,
    dragMomentum: false,
    whileDrag: reduced ? undefined : { scale: 1.015 },
  };

  function change(index: number, next: FlowchartCondition) {
    const updated = rows.map(({ field, selected }, i) =>
      i === index ? next : { field: field.id, value: selected },
    );
    if (value === undefined) setInternal(updated);
    onValueChange?.(updated);
  }

  const icon = trigger.icon ?? <Zap />;

  return (
    <div
      lang={lang}
      data-slot="flowchart"
      role="group"
      className={cn("w-full max-w-[480px] select-none", className)}
      {...props}
    >
      <Card style={CARD_STYLE}>
        <div
          ref={canvas}
          className="relative isolate m-3 flex flex-col items-center py-3"
          onPointerDown={(event) => {
            if (event.target === event.currentTarget) setActive(null);
          }}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-3 -z-20 bg-[radial-gradient(circle,currentColor_1px,transparent_1.25px)] bg-[size:22px_22px] bg-center text-primary/15 dark:text-primary/30"
          />
          <motion.div
            {...drag}
            {...start}
            data-slot="flowchart-trigger"
            className={cn(
              "relative w-full max-w-[300px] touch-none cursor-grab active:cursor-grabbing",
              active === "trigger" && "z-10",
            )}
            onPointerDownCapture={() => setActive("trigger")}
            onFocus={() => setActive("trigger")}
          >
            <div style={{ height: BADGE_SPACE }}>
              <span className={BADGE}>{t.trigger}</span>
            </div>
            <Card cornerRadius={18} style={CARD_STYLE}>
              <button
                type="button"
                aria-pressed={active === "trigger"}
                onClick={() => setActive("trigger")}
                className={cn(
                  stepCardClass(active === "trigger"),
                  "flex cursor-[inherit] items-center gap-2.5 p-2 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                )}
              >
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-accent text-accent-foreground ring-1 ring-primary/20 [&_svg]:size-4">
                  {icon}
                </span>
                <span className="min-w-0 wrap-anywhere">
                  <span className="block text-[13px] leading-tight font-semibold">
                    {trigger.title}
                  </span>
                  {trigger.description && (
                    <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                      {trigger.description}
                    </span>
                  )}
                </span>
              </button>
            </Card>
          </motion.div>
          <svg
            aria-hidden
            width="2"
            height={GAP}
            className={cn(
              "pointer-events-none -z-10 shrink-0 overflow-visible motion-safe:transition-colors",
              active ? "stroke-primary" : "stroke-primary/35",
            )}
          >
            <motion.path d={connector} fill="none" strokeWidth={1.5} />
          </svg>
          <motion.div
            {...drag}
            {...end}
            data-slot="flowchart-condition"
            className={cn(
              "relative w-full max-w-[404px] touch-none cursor-grab active:cursor-grabbing",
              active === "condition" && "z-10",
            )}
            onPointerDownCapture={() => setActive("condition")}
            onFocus={() => setActive("condition")}
          >
            <div style={{ height: BADGE_SPACE }}>
              <button
                type="button"
                aria-pressed={active === "condition"}
                onClick={() => setActive("condition")}
                className={cn(
                  BADGE,
                  "cursor-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-ring",
                )}
              >
                {t.condition}
              </button>
            </div>
            <Card cornerRadius={18} style={CARD_STYLE}>
              <CardContent
                className={cn(
                  stepCardClass(active === "condition"),
                  "flex flex-col gap-1.5 px-2.5 py-2 text-[12.5px] text-muted-foreground",
                )}
              >
                {rows.length === 0 && <span>{t.empty}</span>}
                {rows.map(({ field, selected }, index) => (
                  <div key={index} className="flex min-w-0 items-start gap-1.5">
                    <GripVertical aria-hidden className="-mx-0.5 mt-1 size-4 shrink-0 opacity-60" />
                    <span className="min-w-7 leading-6">
                      {index === 0 ? t.first : t.next}
                    </span>
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                      <span className="inline-flex min-h-6 min-w-0 max-w-full items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium text-foreground shadow-xs ring-1 ring-border [&_svg]:size-3 [&_svg]:shrink-0 [&_svg]:text-accent-foreground">
                        {icon}
                        <span className="min-w-0 wrap-anywhere">{trigger.source}</span>
                      </span>
                      <Choice
                        label={`${t.field} ${index + 1}`}
                        value={field.id}
                        options={available}
                        onChange={(next) =>
                          change(index, { field: next.id, value: next.values[0] })
                        }
                      />
                      <span>{t.operator}</span>
                      <Choice
                        dot
                        label={`${t.value} ${index + 1} (${field.label})`}
                        value={selected}
                        options={field.values.map((id) => ({ id, label: id }))}
                        onChange={(next) =>
                          change(index, { field: field.id, value: next.id })
                        }
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </Card>
    </div>
  );
}

export default Flowchart;
