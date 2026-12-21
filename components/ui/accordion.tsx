"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { ChevronDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type AccordionContextValue = {
  openValues: string[];
  toggle: (value: string) => void;
};

const AccordionContext = React.createContext<AccordionContextValue | null>(
  null,
);
const AccordionItemContext = React.createContext<{
  value: string;
  open: boolean;
} | null>(null);

type AccordionProps = React.ComponentProps<"div"> & {
  type?: "single" | "multiple";
  collapsible?: boolean;
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
};

function toArray(val?: string | string[]) {
  if (val === undefined) return [];
  return Array.isArray(val) ? val : val ? [val] : [];
}

function Accordion({
  className,
  type = "single",
  collapsible = false,
  value: controlledValue,
  defaultValue,
  onValueChange,
  ...props
}: AccordionProps) {
  const [uncontrolled, setUncontrolled] = React.useState<string[]>(() =>
    toArray(defaultValue),
  );
  const isControlled = controlledValue !== undefined;
  const openValues = isControlled ? toArray(controlledValue) : uncontrolled;

  const toggle = React.useCallback(
    (itemValue: string) => {
      const isOpen = openValues.includes(itemValue);
      let next: string[];
      if (type === "multiple") {
        next = isOpen
          ? openValues.filter((v) => v !== itemValue)
          : [...openValues, itemValue];
      } else if (isOpen) {
        next = collapsible ? [] : openValues;
      } else {
        next = [itemValue];
      }
      if (!isControlled) setUncontrolled(next);
      onValueChange?.(type === "multiple" ? next : (next[0] ?? ""));
    },
    [openValues, type, collapsible, isControlled, onValueChange],
  );

  return (
    <AccordionContext.Provider value={{ openValues, toggle }}>
      <div data-slot="accordion" className={cn("w-full", className)} {...props} />
    </AccordionContext.Provider>
  );
}

function AccordionItem({
  className,
  value,
  ...props
}: React.ComponentProps<"div"> & { value: string }) {
  const ctx = React.useContext(AccordionContext);
  const open = ctx?.openValues.includes(value) ?? false;

  return (
    <AccordionItemContext.Provider value={{ value, open }}>
      <div
        data-slot="accordion-item"
        data-state={open ? "open" : "closed"}
        className={cn("border-b border-border last:border-b-0", className)}
        {...props}
      />
    </AccordionItemContext.Provider>
  );
}

function AccordionTrigger({
  className,
  children,
  onClick,
  ...props
}: React.ComponentProps<"button">) {
  const accordion = React.useContext(AccordionContext);
  const item = React.useContext(AccordionItemContext);
  const open = item?.open ?? false;

  return (
    <h3 className="flex">
      <button
        type="button"
        aria-expanded={open}
        data-slot="accordion-trigger"
        data-state={open ? "open" : "closed"}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented && item) accordion?.toggle(item.value);
        }}
        className={cn(
          "flex flex-1 items-start justify-between gap-4 rounded-md py-4 text-left text-sm font-medium outline-none motion-safe:transition-all hover:underline focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&[data-state=open]>svg]:rotate-180",
          className,
        )}
        {...props}
      >
        {children}
        <ChevronDownIcon className="pointer-events-none size-4 shrink-0 translate-y-0.5 text-muted-foreground motion-safe:transition-transform duration-200" />
      </button>
    </h3>
  );
}

function AccordionContent({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const item = React.useContext(AccordionItemContext);
  const open = item?.open ?? false;

  return (
    <div
      role="region"
      aria-hidden={!open}
      data-slot="accordion-content"
      data-state={open ? "open" : "closed"}
      className={cn(
        "grid text-sm motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-[240ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]",
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
      )}
      {...props}
    >
      <div className="overflow-hidden">
        <div
          className={cn(
            "pt-0 pb-4 motion-safe:transition-[transform,filter] motion-safe:duration-[240ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]",
            open
              ? "translate-y-0 blur-0"
              : "-translate-y-1 motion-safe:blur-[2px]",
            className,
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

type CollapsibleContextValue = {
  open: boolean;
  disabled?: boolean;
  toggle: () => void;
};

const CollapsibleContext = React.createContext<CollapsibleContextValue | null>(
  null,
);

type CollapsibleProps = React.ComponentProps<"div"> & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
};

function Collapsible({
  className,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  disabled,
  ...props
}: CollapsibleProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolled;

  const toggle = React.useCallback(() => {
    if (disabled) return;
    const next = !open;
    if (!isControlled) setUncontrolled(next);
    onOpenChange?.(next);
  }, [disabled, open, isControlled, onOpenChange]);

  return (
    <CollapsibleContext.Provider value={{ open, disabled, toggle }}>
      <div
        data-slot="collapsible"
        data-state={open ? "open" : "closed"}
        data-disabled={disabled ? "" : undefined}
        className={cn(className)}
        {...props}
      />
    </CollapsibleContext.Provider>
  );
}

function CollapsibleTrigger({
  asChild = false,
  onClick,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const ctx = React.useContext(CollapsibleContext);
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      type={asChild ? undefined : "button"}
      aria-expanded={ctx?.open}
      data-slot="collapsible-trigger"
      data-state={ctx?.open ? "open" : "closed"}
      disabled={ctx?.disabled}
      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        if (!e.defaultPrevented) ctx?.toggle();
      }}
      {...props}
    />
  );
}

function CollapsibleContent({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const ctx = React.useContext(CollapsibleContext);
  const open = ctx?.open ?? false;

  return (
    <div
      aria-hidden={!open}
      data-slot="collapsible-content"
      data-state={open ? "open" : "closed"}
      className={cn(
        "grid motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-[240ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]",
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
      )}
      {...props}
    >
      <div className="overflow-hidden">
        <div
          className={cn(
            "motion-safe:transition-[transform,filter] motion-safe:duration-[240ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]",
            open
              ? "translate-y-0 blur-0"
              : "-translate-y-1 motion-safe:blur-[2px]",
            className,
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
};
