"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { CopyField } from "@/components/ui/copy-field";
import { cn } from "@/lib/utils";

export type SecretFieldProps = Omit<ComponentProps<"div">, "children" | "lang"> & {
  value: string;
  revealMs?: number;
  disabled?: boolean;
  lang?: "en" | "zh";
};

export function SecretField({
  value, revealMs = 4000, disabled, lang = "en", className, ...props
}: SecretFieldProps) {
  const [shown, setShown] = useState<string | null>(null);
  const visible = !disabled && !!value && shown === value;
  const zh = lang === "zh";
  const label = zh ? "按住显示，松开隐藏" : "Hold to reveal, release to hide";
  const hide = () => setShown(null);
  useEffect(() => {
    if (shown === null) return;
    const timer = window.setTimeout(hide, visible ? revealMs : 0);
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("blur", hide);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [shown, visible, revealMs]);

  return (
    <div {...props} data-slot="secret-field" lang={lang} className={cn("w-full min-w-0", className)}>
      <CopyField value={value} lang={lang} disabled={disabled}>
        <div className="flex items-center gap-2 select-none">
          <span className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap" dir="ltr">
            {visible ? value : "••••••••••••" + (value.length > 8 ? value.slice(-4) : "")}
          </span>
          <button type="button" disabled={disabled || !value} title={label} aria-label={label} aria-pressed={visible}
            className="grid size-9 shrink-0 touch-none cursor-pointer place-content-center rounded-xl text-muted-foreground hover:bg-muted focus-visible:outline-ring disabled:cursor-default disabled:opacity-40 aria-pressed:bg-primary/10 aria-pressed:text-primary motion-safe:transition-colors"
            onPointerDown={(event) => {
              if (event.button !== 0 || !event.isPrimary) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              setShown(value);
            }}
            onContextMenu={(event) => event.preventDefault()}
            onPointerUp={hide} onPointerCancel={hide} onLostPointerCapture={hide} onBlur={hide}
            onKeyDown={(event) => {
              if (event.key === "Escape") hide();
              if (event.key !== " " && event.key !== "Enter") return;
              event.preventDefault();
              if (!event.repeat) setShown(value);
            }}
            onKeyUp={(event) => { if (event.key === " " || event.key === "Enter") hide(); }}
          >
            {visible ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
          </button>
        </div>
      </CopyField>
    </div>
  );
}
