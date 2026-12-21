"use client";

import * as React from "react";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type SelectContextValue = {
  open: boolean;
  present: boolean;
  setOpen: (open: boolean) => void;
  value?: string;
  onValueChange: (value: string, label?: string) => void;
  registerLabel: (value: string, label: string) => void;
  selectedLabel?: string;
  listboxId: string;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  disabled?: boolean;
};

const SelectContext = React.createContext<SelectContextValue | null>(null);

function useSelect() {
  const ctx = React.useContext(SelectContext);
  if (!ctx) throw new Error("Select components must be used within <Select>");
  return ctx;
}

type SelectProps = {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  children: React.ReactNode;
};

function Select({
  value: controlledValue,
  defaultValue,
  onValueChange,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  disabled,
  children,
}: SelectProps) {
  const [uncontrolledValue, setUncontrolledValue] =
    React.useState(defaultValue);
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const [labelMap, setLabelMap] = React.useState<Record<string, string>>({});
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const listboxId = React.useId();

  const isValueControlled = controlledValue !== undefined;
  const value = isValueControlled ? controlledValue : uncontrolledValue;
  const isOpenControlled = controlledOpen !== undefined;
  const open = isOpenControlled ? controlledOpen : uncontrolledOpen;
  const [present, setPresent] = React.useState(open);
  if (open && !present) setPresent(true);

  React.useEffect(() => {
    if (open) return;
    const id = setTimeout(() => setPresent(false), 160);
    return () => clearTimeout(id);
  }, [open]);

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (disabled && next) return;
      if (!isOpenControlled) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [disabled, isOpenControlled, onOpenChange],
  );

  const registerLabel = React.useCallback((val: string, label: string) => {
    setLabelMap((prev) => (prev[val] === label ? prev : { ...prev, [val]: label }));
  }, []);

  const handleValueChange = React.useCallback(
    (next: string, label?: string) => {
      if (!isValueControlled) setUncontrolledValue(next);
      if (label) registerLabel(next, label);
      onValueChange?.(next);
      setOpen(false);
      triggerRef.current?.focus();
    },
    [isValueControlled, onValueChange, registerLabel, setOpen],
  );

  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !triggerRef.current?.contains(target) &&
        !contentRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, setOpen]);

  const resolvedLabel =
    value !== undefined ? (labelMap[value] ?? value) : undefined;

  return (
    <SelectContext.Provider
      value={{
        open,
        present,
        setOpen,
        value,
        onValueChange: handleValueChange,
        registerLabel,
        selectedLabel: resolvedLabel,
        listboxId,
        triggerRef,
        contentRef,
        disabled,
      }}
    >
      <div data-slot="select" className="relative inline-block">
        {children}
      </div>
    </SelectContext.Provider>
  );
}

function SelectGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="group"
      data-slot="select-group"
      className={cn("p-1", className)}
      {...props}
    />
  );
}

function SelectValue({
  placeholder,
  className,
  ...props
}: React.ComponentProps<"span"> & { placeholder?: string }) {
  const { value, selectedLabel } = useSelect();
  const hasValue = value !== undefined && value !== "";

  return (
    <span
      data-slot="select-value"
      data-placeholder={!hasValue ? "" : undefined}
      className={cn(
        "line-clamp-1 flex items-center gap-2",
        !hasValue && "text-muted-foreground",
        className,
      )}
      {...props}
    >
      {hasValue ? selectedLabel : placeholder}
    </span>
  );
}

function SelectTrigger({
  className,
  size = "default",
  children,
  disabled,
  onClick,
  ...props
}: React.ComponentProps<"button"> & {
  size?: "sm" | "default";
}) {
  const {
    open,
    setOpen,
    listboxId,
    triggerRef,
    disabled: groupDisabled,
  } = useSelect();
  const isDisabled = disabled ?? groupDisabled;

  return (
    <button
      ref={triggerRef}
      type="button"
      role="combobox"
      aria-controls={listboxId}
      aria-expanded={open}
      aria-haspopup="listbox"
      data-slot="select-trigger"
      data-size={size}
      data-state={open ? "open" : "closed"}
      disabled={isDisabled}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) setOpen(!open);
      }}
      className={cn(
        "flex w-fit cursor-pointer items-center justify-between gap-2 rounded-xl border border-black/[0.08] bg-white px-3.5 py-2 text-sm whitespace-nowrap shadow-[0_0.5px_1px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.06),inset_0_0.5px_0_rgba(255,255,255,0.9)] outline-none motion-safe:transition-[color,border-color,box-shadow,background-color] hover:bg-[#FAFAFD] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/35 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-[size=default]:h-9 data-[size=sm]:h-8 dark:border-white/[0.1] dark:bg-[#222224] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35),inset_0_0.5px_0_rgba(255,255,255,0.07)] dark:hover:bg-[#2A2A2D] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      {children}
      <ChevronDownIcon className="size-4 opacity-50 motion-safe:transition-transform motion-safe:duration-200 [[data-state=open]>&]:rotate-180" />
    </button>
  );
}

function SelectContent({
  className,
  children,
  align = "start",
  ...props
}: React.ComponentProps<"div"> & {
  align?: "start" | "center" | "end";
}) {
  const { open, present, listboxId, contentRef } = useSelect();

  if (!present) return null;

  return (
    <div
      ref={contentRef}
      id={listboxId}
      role="listbox"
      data-slot="select-content"
      data-state={open ? "open" : "closed"}
      className={cn(
        "absolute top-full z-50 mt-1.5 max-h-72 min-w-full origin-top overflow-x-hidden overflow-y-auto rounded-2xl border border-black/[0.08] bg-popover p-1.5 text-popover-foreground shadow-[0_8px_30px_rgba(0,0,0,0.12)] ring-1 ring-black/[0.04] dark:border-white/[0.1] dark:shadow-[0_8px_30px_rgba(0,0,0,0.5)] dark:ring-white/[0.08]",
        align === "start" && "left-0",
        align === "center" && "left-1/2 -translate-x-1/2",
        align === "end" && "right-0",
        open ? "t-popover-in" : "t-popover-out pointer-events-none",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

function SelectLabel({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="select-label"
      className={cn("px-2 py-1.5 text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

function SelectItem({
  className,
  children,
  value,
  disabled,
  onClick,
  ...props
}: Omit<React.ComponentProps<"button">, "value"> & {
  value: string;
}) {
  const { value: selectedValue, onValueChange, registerLabel } = useSelect();
  const isSelected = selectedValue === value;
  const textLabel = typeof children === "string" ? children : undefined;

  React.useEffect(() => {
    if (textLabel) registerLabel(value, textLabel);
  }, [value, textLabel, registerLabel]);

  return (
    <button
      type="button"
      role="option"
      aria-selected={isSelected}
      data-slot="select-item"
      data-state={isSelected ? "checked" : "unchecked"}
      disabled={disabled}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented && !disabled) {
          onValueChange(
            value,
            textLabel ?? e.currentTarget.textContent ?? value,
          );
        }
      }}
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-left text-sm outline-none select-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      <span className="flex-1 truncate">{children}</span>
      <span className="absolute right-2 flex size-3.5 items-center justify-center">
        {isSelected ? <CheckIcon className="t-check-pop size-4" /> : null}
      </span>
    </button>
  );
}

function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      role="separator"
      data-slot="select-separator"
      className={cn("pointer-events-none -mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}

function NativeSelect({
  className,
  size = "default",
  ...props
}: Omit<React.ComponentProps<"select">, "size"> & {
  size?: "sm" | "default";
}) {
  return (
    <div
      className="group/native-select relative w-fit has-[select:disabled]:opacity-50"
      data-slot="native-select-wrapper"
    >
      <select
        data-slot="native-select"
        data-size={size}
        className={cn(
          "h-9 w-full min-w-0 appearance-none rounded-xl border border-black/[0.08] bg-white px-3.5 py-2 pr-9 text-sm shadow-[0_0.5px_1px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.06),inset_0_0.5px_0_rgba(255,255,255,0.9)] outline-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground motion-safe:transition-[color,border-color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/35 disabled:pointer-events-none disabled:cursor-not-allowed aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-[size=sm]:h-8 data-[size=sm]:py-1 dark:border-white/[0.1] dark:bg-[#222224] dark:hover:bg-[#2A2A2D] dark:aria-invalid:ring-destructive/40",
          className,
        )}
        {...props}
      />
      <ChevronDownIcon
        className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground opacity-50 select-none"
        aria-hidden="true"
        data-slot="native-select-icon"
      />
    </div>
  );
}

function NativeSelectOption({ ...props }: React.ComponentProps<"option">) {
  return <option data-slot="native-select-option" {...props} />;
}

function NativeSelectOptGroup({
  className,
  ...props
}: React.ComponentProps<"optgroup">) {
  return (
    <optgroup
      data-slot="native-select-optgroup"
      className={cn(className)}
      {...props}
    />
  );
}

export {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
};
