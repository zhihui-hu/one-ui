"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, CircleCheck, CircleMinus, Clock3, Moon, Radio } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Avatar, AvatarBadge, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

const SPRING = { type: "spring", stiffness: 340, damping: 30, mass: 0.9 } as const;

const statuses = [
  { en: "Available", zh: "在线", color: "bg-emerald-500", icon: CircleCheck },
  { en: "In a meeting", zh: "会议中", color: "bg-amber-500", icon: Radio },
  { en: "Do not disturb", zh: "请勿打扰", color: "bg-rose-500", icon: CircleMinus },
  { en: "Away", zh: "暂离", color: "bg-muted-foreground", icon: Moon },
];

export default function StatusPicker({ isZh = false }: { isZh?: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const [selected, setSelected] = useState(0);
  const [draft, setDraft] = useState(0);
  const [minutes, setMinutes] = useState(30);
  const [until, setUntil] = useState<number>();
  const [open, setOpen] = useState(true);
  const button = useRef<HTMLButtonElement>(null);
  const group = useId();
  const lang = isZh ? "zh" : "en";
  const status = statuses[selected];
  const expiry = until
    ? new Date(until).toLocaleTimeString(isZh ? "zh-CN" : "en-US", { hour: "2-digit", minute: "2-digit" })
    : null;

  useEffect(() => {
    if (!until) return;
    function expire() {
      if (until && Date.now() >= until) {
        setSelected(0);
        setUntil(undefined);
      }
    }
    const timer = window.setTimeout(expire, Math.max(0, until - Date.now()));
    document.addEventListener("visibilitychange", expire);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", expire);
    };
  }, [until]);

  function close() {
    setOpen(false);
    button.current?.focus();
  }

  return (
    <motion.section
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : SPRING}
      className="mx-auto w-full max-w-sm rounded-3xl border border-border/70 bg-background p-3.5 text-sm text-foreground shadow-xs"
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          e.preventDefault();
          close();
        }
      }}
    >
      <div className="flex items-center gap-3 p-1">
        <Avatar size="lg" hint={`Mika · ${status[lang]}`}>
          <AvatarFallback className="bg-primary font-semibold text-primary-foreground">MK</AvatarFallback>
          <AvatarBadge className={status.color} />
        </Avatar>
        <div className="min-w-0 flex-1">
          <strong className="font-semibold">Mika Lin</strong>
          <p className="truncate text-xs text-muted-foreground" role="status">
            {status[lang]}
            {expiry ? (isZh ? ` · ${expiry} 恢复` : ` until ${expiry}`) : ""}
          </p>
        </div>
        <Button
          ref={button}
          type="button"
          size="sm"
          variant="secondary"
          className="rounded-full text-xs"
          aria-expanded={open}
          aria-controls={group}
          onClick={() => {
            setDraft(selected);
            setOpen(!open);
          }}
        >
          {isZh ? "状态" : "Status"}
          <ChevronDown className={cn("size-3.5 motion-safe:transition-transform", open && "rotate-180")} />
        </Button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.form
            key="status-form"
            id={group}
            initial={reduced ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduced ? undefined : { opacity: 0, height: 0 }}
            transition={reduced ? { duration: 0 } : { ...SPRING, opacity: { duration: 0.16 } }}
            className="overflow-hidden"
            onSubmit={(event) => {
              event.preventDefault();
              setSelected(draft);
              setUntil(draft && minutes ? Date.now() + minutes * 60000 : undefined);
              if (selected !== draft) playSound("softTap", { volume: 0.6 });
              close();
            }}
          >
            <div className="mt-2.5 space-y-3 border-t border-border/60 pt-3">
              <fieldset className="space-y-1">
                <legend className="sr-only">{isZh ? "选择状态" : "Choose status"}</legend>
                {statuses.map(({ icon: Icon, color, ...labels }, i) => (
                  <label
                    key={labels.en}
                    className={cn(
                      "flex min-h-10.5 cursor-pointer items-center gap-3 rounded-xl px-3 hover:bg-muted/60 has-focus-visible:ring-2 has-focus-visible:ring-ring motion-safe:transition-colors",
                      draft === i && "bg-muted font-medium",
                    )}
                  >
                    <input
                      type="radio"
                      name={group}
                      className="sr-only"
                      checked={draft === i}
                      onChange={() => setDraft(i)}
                    />
                    <span className={cn("grid size-6 place-items-center rounded-full text-white", color)}>
                      <Icon className="size-3.5" />
                    </span>
                    {labels[lang]}
                    {draft === i && <Check aria-hidden className="ml-auto size-4 text-primary" />}
                  </label>
                ))}
              </fieldset>
              {draft !== 0 && (
                <label className="flex items-center gap-2 px-2 text-xs text-muted-foreground">
                  <Clock3 className="size-4" />
                  {isZh ? "恢复在线" : "Reset after"}
                  <select
                    className="ml-auto rounded-lg border border-border bg-background px-2 py-1.5 text-foreground"
                    value={minutes}
                    onChange={(event) => setMinutes(Number(event.target.value))}
                  >
                    {[15, 30, 60, 120, 0].map((value) => (
                      <option key={value} value={value}>
                        {value ? (isZh ? `${value} 分钟后` : `${value} min`) : isZh ? "手动恢复" : "Never"}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <div className="flex justify-end gap-2">
                <Button type="button" size="sm" variant="ghost" onClick={close}>
                  {isZh ? "取消" : "Cancel"}
                </Button>
                <Button type="submit" size="sm">
                  {isZh ? "保存" : "Save"}
                </Button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
