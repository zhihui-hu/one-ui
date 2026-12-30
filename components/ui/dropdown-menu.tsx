"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Slot } from "@/lib/slot";
import { CheckIcon, CircleIcon } from "lucide-react";
import {
  useAnchoredOverlay,
  type AnchoredOverlay,
  type OverlayProps,
} from "@/lib/use-overlay";
import { cn } from "@/lib/utils";

const DropdownContext = React.createContext<AnchoredOverlay | null>(null);

function useDropdown() {
  const ctx = React.useContext(DropdownContext);
  if (!ctx) {
    throw new Error(
      "DropdownMenu components must be used within <DropdownMenu>",
    );
  }
  return ctx;
}

function DropdownMenu({ children, ...props }: OverlayProps) {
  const overlay = useAnchoredOverlay(props);

  return (
    <DropdownContext.Provider value={overlay}>
      <div
        ref={overlay.rootRef}
        data-slot="dropdown-menu"
        className="relative inline-block"
      >
        {children}
      </div>
    </DropdownContext.Provider>
  );
}

function DropdownMenuTrigger({
  asChild = false,
  onClick,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const { open, setOpen } = useDropdown();
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      type={asChild ? undefined : "button"}
      aria-haspopup="menu"
      aria-expanded={open}
      data-slot="dropdown-menu-trigger"
      data-state={open ? "open" : "closed"}
      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        if (!e.defaultPrevented) setOpen(!open);
      }}
      {...props}
    />
  );
}

function DropdownMenuContent({
  className,
  align = "start",
  side = "bottom",
  ...props
}: React.ComponentProps<"div"> & {
  align?: "start" | "center" | "end";
  side?: "top" | "bottom";
}) {
  const { open, present } = useDropdown();
  if (!present) return null;

  return (
    <div
      role="menu"
      data-slot="dropdown-menu-content"
      data-state={open ? "open" : "closed"}
      className={cn(
        "absolute z-50 min-w-[10rem] overflow-hidden rounded-2xl border border-black/[0.08] bg-popover p-1.5 text-popover-foreground shadow-[0_8px_30px_rgba(0,0,0,0.12)] ring-1 ring-black/[0.04] dark:border-white/[0.1] dark:shadow-[0_8px_30px_rgba(0,0,0,0.5)] dark:ring-white/[0.08]",
        side === "bottom"
          ? "top-full mt-1.5 origin-top"
          : "bottom-full mb-1.5 origin-bottom",
        align === "start" && "left-0",
        align === "center" && "left-1/2 -translate-x-1/2",
        align === "end" && "right-0",
        open
          ? side === "bottom"
            ? "t-popover-in"
            : "t-popover-top-in"
          : "t-popover-out pointer-events-none",
        className,
      )}
      {...props}
    />
  );
}

function DropdownMenuGroup({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      role="group"
      data-slot="dropdown-menu-group"
      className={cn(className)}
      {...props}
    />
  );
}

type ContextMenuContextValue = AnchoredOverlay & {
  pos: { x: number; y: number };
  openAt: (x: number, y: number) => void;
};

const ContextMenuContext = React.createContext<ContextMenuContextValue | null>(
  null,
);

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
  const overlay = useAnchoredOverlay();
  const { setOpen } = overlay;
  const [pos, setPos] = React.useState({ x: 0, y: 0 });

  const openAt = React.useCallback(
    (x: number, y: number) => {
      setPos({ x, y });
      setOpen(true);
    },
    [setOpen],
  );

  return (
    <ContextMenuContext.Provider value={{ ...overlay, pos, openAt }}>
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
  const { open, present, pos, rootRef } = useContextMenu();
  if (!present || typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={rootRef}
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

type MenuKind = "dropdown-menu" | "context-menu";
type MenuItemProps = React.ComponentProps<"button"> & {
  inset?: boolean;
  variant?: "default" | "destructive";
};

const itemIcons =
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";

function renderMenuItem(
  menu: MenuKind,
  {
    className,
    inset,
    variant = "default",
    onClick,
    disabled,
    ...props
  }: MenuItemProps,
  setOpen: AnchoredOverlay["setOpen"],
) {
  return (
    <button
      type="button"
      role="menuitem"
      data-slot={`${menu}-item`}
      data-inset={inset}
      data-variant={variant}
      disabled={disabled}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented && !disabled) setOpen(false);
      }}
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm outline-none select-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground disabled:pointer-events-none disabled:opacity-50 data-[inset]:pl-8 data-[variant=destructive]:text-destructive data-[variant=destructive]:hover:bg-destructive/10",
        menu === "dropdown-menu" && "data-[variant=destructive]:focus:bg-destructive/10",
        itemIcons,
        className,
      )}
      {...props}
    />
  );
}

function DropdownMenuItem(props: MenuItemProps) {
  const { setOpen } = useDropdown();
  return renderMenuItem("dropdown-menu", props, setOpen);
}

function ContextMenuItem(props: MenuItemProps) {
  const { setOpen } = useContextMenu();
  return renderMenuItem("context-menu", props, setOpen);
}

type MenuCheckboxItemProps = React.ComponentProps<"button"> & {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

const choiceItem =
  "relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-left text-sm outline-none select-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground disabled:pointer-events-none disabled:opacity-50";
const choiceIndicator =
  "pointer-events-none absolute left-2 flex size-3.5 items-center justify-center";

function renderMenuCheckboxItem(
  menu: MenuKind,
  {
    className,
    children,
    checked = false,
    onCheckedChange,
    onClick,
    disabled,
    ...props
  }: MenuCheckboxItemProps,
) {
  return (
    <button
      type="button"
      role="menuitemcheckbox"
      aria-checked={checked}
      data-slot={`${menu}-checkbox-item`}
      disabled={disabled}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented && !disabled) onCheckedChange?.(!checked);
      }}
      className={cn(choiceItem, menu === "dropdown-menu" && itemIcons, className)}
      {...props}
    >
      <span className={choiceIndicator}>
        {checked ? <CheckIcon className="t-check-pop size-4" /> : null}
      </span>
      {children}
    </button>
  );
}

function DropdownMenuCheckboxItem(props: MenuCheckboxItemProps) {
  return renderMenuCheckboxItem("dropdown-menu", props);
}

function ContextMenuCheckboxItem(props: MenuCheckboxItemProps) {
  return renderMenuCheckboxItem("context-menu", props);
}

type MenuRadioGroupValue = {
  value?: string;
  onValueChange?: (value: string) => void;
};
type MenuRadioGroupProps = React.ComponentProps<"div"> & MenuRadioGroupValue;
type MenuRadioItemProps = Omit<React.ComponentProps<"button">, "value"> & {
  value: string;
};

const DropdownRadioContext = React.createContext<MenuRadioGroupValue | null>(null);
const ContextRadioContext = React.createContext<MenuRadioGroupValue | null>(null);

function renderMenuRadioGroup(
  menu: MenuKind,
  { value, onValueChange, children, ...props }: MenuRadioGroupProps,
) {
  const RadioContext =
    menu === "dropdown-menu" ? DropdownRadioContext : ContextRadioContext;
  return (
    <RadioContext.Provider value={{ value, onValueChange }}>
      <div role="group" data-slot={`${menu}-radio-group`} {...props}>
        {children}
      </div>
    </RadioContext.Provider>
  );
}

function DropdownMenuRadioGroup(props: MenuRadioGroupProps) {
  return renderMenuRadioGroup("dropdown-menu", props);
}

function ContextMenuRadioGroup(props: MenuRadioGroupProps) {
  return renderMenuRadioGroup("context-menu", props);
}

function renderMenuRadioItem(
  menu: MenuKind,
  {
    className,
    children,
    value,
    onClick,
    disabled,
    ...props
  }: MenuRadioItemProps,
  radio: MenuRadioGroupValue | null,
) {
  const checked = radio?.value === value;
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={checked}
      data-slot={`${menu}-radio-item`}
      disabled={disabled}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented && !disabled) radio?.onValueChange?.(value);
      }}
      className={cn(choiceItem, className)}
      {...props}
    >
      <span className={choiceIndicator}>
        {checked ? (
          <CircleIcon
            className={cn(menu === "dropdown-menu" && "t-check-pop", "size-2 fill-current")}
          />
        ) : null}
      </span>
      {children}
    </button>
  );
}

function DropdownMenuRadioItem(props: MenuRadioItemProps) {
  const radio = React.useContext(DropdownRadioContext);
  return renderMenuRadioItem("dropdown-menu", props, radio);
}

function ContextMenuRadioItem(props: MenuRadioItemProps) {
  const radio = React.useContext(ContextRadioContext);
  return renderMenuRadioItem("context-menu", props, radio);
}

type MenuLabelProps = React.ComponentProps<"div"> & { inset?: boolean };

function renderMenuLabel(
  menu: MenuKind,
  { className, inset, ...props }: MenuLabelProps,
) {
  return (
    <div
      data-slot={`${menu}-label`}
      data-inset={inset}
      className={cn(
        "px-2 py-1.5 text-sm font-medium",
        menu === "context-menu" && "text-foreground",
        "data-[inset]:pl-8",
        className,
      )}
      {...props}
    />
  );
}

function DropdownMenuLabel(props: MenuLabelProps) {
  return renderMenuLabel("dropdown-menu", props);
}

function ContextMenuLabel(props: MenuLabelProps) {
  return renderMenuLabel("context-menu", props);
}

function renderMenuSeparator(
  menu: MenuKind,
  { className, ...props }: React.ComponentProps<"div">,
) {
  return (
    <div
      role="separator"
      data-slot={`${menu}-separator`}
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}

function DropdownMenuSeparator(props: React.ComponentProps<"div">) {
  return renderMenuSeparator("dropdown-menu", props);
}

function ContextMenuSeparator(props: React.ComponentProps<"div">) {
  return renderMenuSeparator("context-menu", props);
}

function renderMenuShortcut(
  menu: MenuKind,
  { className, ...props }: React.ComponentProps<"span">,
) {
  return (
    <span
      data-slot={`${menu}-shortcut`}
      className={cn("ml-auto text-xs tracking-widest text-muted-foreground", className)}
      {...props}
    />
  );
}

function DropdownMenuShortcut(props: React.ComponentProps<"span">) {
  return renderMenuShortcut("dropdown-menu", props);
}

function ContextMenuShortcut(props: React.ComponentProps<"span">) {
  return renderMenuShortcut("context-menu", props);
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
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
};
