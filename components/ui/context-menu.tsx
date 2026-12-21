"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { CheckIcon, CircleIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type ContextMenuContextValue = {
  open: boolean;
  present: boolean;
  pos: { x: number; y: number };
  openAt: (x: number, y: number) => void;
  close: () => void;
  menuRef: React.RefObject<HTMLDivElement | null>;
};

const ContextMenuContext = React.createContext<ContextMenuContextValue | null>(
  null,
);
const RadioContext = React.createContext<{
  value?: string;
  onValueChange?: (value: string) => void;
} | null>(null);

function useContextMenu() {
  const ctx = React.useContext(ContextMenuContext);
  if (!ctx) {
    throw new Error(
      "ContextMenu components must be used within <ContextMenu>",
    );
  }
  return ctx;
}

function ContextMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const [present, setPresent] = React.useState(false);
  if (open && !present) setPresent(true);
  const [pos, setPos] = React.useState({ x: 0, y: 0 });
  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (open) return;
    const id = setTimeout(() => setPresent(false), 160);
    return () => clearTimeout(id);
  }, [open]);

  const openAt = React.useCallback((x: number, y: number) => {
    setPos({ x, y });
    setOpen(true);
  }, []);

  const close = React.useCallback(() => setOpen(false), []);

  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) close();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  return (
    <ContextMenuContext.Provider
      value={{ open, present, pos, openAt, close, menuRef }}
    >
      {children}
    </ContextMenuContext.Provider>
  );
}

function ContextMenuTrigger({
  className,
  onContextMenu,
  ...props
}: React.ComponentProps<"div">) {
  const { openAt } = useContextMenu();

  return (
    <div
      data-slot="context-menu-trigger"
      onContextMenu={(e) => {
        onContextMenu?.(e);
        if (!e.defaultPrevented) {
          e.preventDefault();
          openAt(e.clientX, e.clientY);
        }
      }}
      className={cn(className)}
      {...props}
    />
  );
}

function ContextMenuContent({
  className,
  style,
  ...props
}: React.ComponentProps<"div">) {
  const { open, present, pos, menuRef } = useContextMenu();
  if (!present || typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={menuRef}
      role="menu"
      data-slot="context-menu-content"
      data-state={open ? "open" : "closed"}
      style={{ top: pos.y, left: pos.x, ...style }}
      className={cn(
        "fixed z-50 min-w-[10rem] origin-top-left overflow-hidden rounded-2xl border border-black/[0.08] bg-popover p-1.5 text-popover-foreground shadow-[0_8px_30px_rgba(0,0,0,0.12)] ring-1 ring-black/[0.04] dark:border-white/[0.1] dark:shadow-[0_8px_30px_rgba(0,0,0,0.5)] dark:ring-white/[0.08]",
        open ? "t-popover-in" : "t-popover-out pointer-events-none",
        className,
      )}
      {...props}
    />,
    document.body,
  );
}

function ContextMenuItem({
  className,
  inset,
  variant = "default",
  onClick,
  disabled,
  ...props
}: React.ComponentProps<"button"> & {
  inset?: boolean;
  variant?: "default" | "destructive";
}) {
  const { close } = useContextMenu();

  return (
    <button
      type="button"
      role="menuitem"
      data-slot="context-menu-item"
      data-inset={inset}
      data-variant={variant}
      disabled={disabled}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented && !disabled) close();
      }}
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm outline-none select-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground disabled:pointer-events-none disabled:opacity-50 data-[inset]:pl-8 data-[variant=destructive]:text-destructive data-[variant=destructive]:hover:bg-destructive/10 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

function ContextMenuCheckboxItem({
  className,
  children,
  checked = false,
  onCheckedChange,
  onClick,
  disabled,
  ...props
}: React.ComponentProps<"button"> & {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="menuitemcheckbox"
      aria-checked={checked}
      data-slot="context-menu-checkbox-item"
      disabled={disabled}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented && !disabled) onCheckedChange?.(!checked);
      }}
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-left text-sm outline-none select-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
        {checked ? <CheckIcon className="t-check-pop size-4" /> : null}
      </span>
      {children}
    </button>
  );
}

function ContextMenuRadioGroup({
  value,
  onValueChange,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  value?: string;
  onValueChange?: (value: string) => void;
}) {
  return (
    <RadioContext.Provider value={{ value, onValueChange }}>
      <div role="group" data-slot="context-menu-radio-group" {...props}>
        {children}
      </div>
    </RadioContext.Provider>
  );
}

function ContextMenuRadioItem({
  className,
  children,
  value,
  onClick,
  disabled,
  ...props
}: Omit<React.ComponentProps<"button">, "value"> & { value: string }) {
  const radio = React.useContext(RadioContext);
  const checked = radio?.value === value;

  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={checked}
      data-slot="context-menu-radio-item"
      disabled={disabled}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented && !disabled) radio?.onValueChange?.(value);
      }}
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-left text-sm outline-none select-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
        {checked ? <CircleIcon className="size-2 fill-current" /> : null}
      </span>
      {children}
    </button>
  );
}

function ContextMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<"div"> & { inset?: boolean }) {
  return (
    <div
      data-slot="context-menu-label"
      data-inset={inset}
      className={cn(
        "px-2 py-1.5 text-sm font-medium text-foreground data-[inset]:pl-8",
        className,
      )}
      {...props}
    />
  );
}

function ContextMenuSeparator({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      role="separator"
      data-slot="context-menu-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}

function ContextMenuShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="context-menu-shortcut"
      className={cn(
        "ml-auto text-xs tracking-widest text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
};
