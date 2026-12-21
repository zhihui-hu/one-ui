"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Slot } from "@radix-ui/react-slot";
import { XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

type DialogContextValue = {
  open: boolean;
  present: boolean;
  setOpen: (open: boolean) => void;
  titleId: string;
  descriptionId: string;
};

const DialogContext = React.createContext<DialogContextValue | null>(null);

function useDialog() {
  const ctx = React.useContext(DialogContext);
  if (!ctx) throw new Error("Dialog components must be used within <Dialog>");
  return ctx;
}

type DialogProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
};

function Dialog({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}: DialogProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolled;
  const [present, setPresent] = React.useState(open);
  if (open && !present) setPresent(true);
  const titleId = React.useId();
  const descriptionId = React.useId();

  React.useEffect(() => {
    if (open) return;
    const id = setTimeout(() => setPresent(false), 160);
    return () => clearTimeout(id);
  }, [open]);

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolled(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, setOpen]);

  return (
    <DialogContext.Provider
      value={{ open, present, setOpen, titleId, descriptionId }}
    >
      {children}
    </DialogContext.Provider>
  );
}

function DialogTrigger({
  asChild = false,
  onClick,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const { setOpen } = useDialog();
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      type={asChild ? undefined : "button"}
      data-slot="dialog-trigger"
      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        if (!e.defaultPrevented) setOpen(true);
      }}
      {...props}
    />
  );
}

function DialogPortal({ children }: { children: React.ReactNode }) {
  const { present } = useDialog();
  if (!present || typeof document === "undefined") return null;
  return createPortal(children, document.body);
}

function DialogClose({
  asChild = false,
  onClick,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const { setOpen } = useDialog();
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      type={asChild ? undefined : "button"}
      data-slot="dialog-close"
      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        if (!e.defaultPrevented) setOpen(false);
      }}
      {...props}
    />
  );
}

function DialogOverlay({
  className,
  onClick,
  ...props
}: React.ComponentProps<"div">) {
  const { open, setOpen } = useDialog();

  return (
    <div
      data-slot="dialog-overlay"
      data-state={open ? "open" : "closed"}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented && e.target === e.currentTarget) setOpen(false);
      }}
      className={cn(
        "fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px]",
        open ? "t-overlay-in" : "t-overlay-out pointer-events-none",
        className,
      )}
      {...props}
    />
  );
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  responsive = true,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean;
  responsive?: boolean;
}) {
  const { open, setOpen, titleId, descriptionId } = useDialog();

  return (
    <DialogPortal>
      <DialogOverlay />
      <div
        data-slot="dialog-positioner"
        className={cn(
          "pointer-events-none fixed inset-0 z-50 flex justify-center",
          responsive ? "items-end p-0 sm:items-center sm:p-4" : "items-center p-4",
        )}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={descriptionId}
          data-slot="dialog-content"
          data-state={open ? "open" : "closed"}
          data-responsive={responsive ? "true" : undefined}
          className={cn(
            "pointer-events-auto relative grid max-h-[85dvh] w-full gap-4 overflow-y-auto border border-black/[0.08] bg-background shadow-[0_16px_48px_rgba(0,0,0,0.16)] ring-1 ring-black/[0.04] dark:border-white/[0.1] dark:shadow-[0_16px_48px_rgba(0,0,0,0.6)] dark:ring-white/[0.08]",
            responsive
              ? "rounded-t-[24px] rounded-b-none border-x-0 border-b-0 px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:max-w-lg sm:rounded-2xl sm:border sm:p-6"
              : "max-w-lg rounded-2xl p-6",
            open
              ? responsive
                ? "t-dialog-responsive-in"
                : "t-modal-in"
              : responsive
                ? "t-dialog-responsive-out pointer-events-none"
                : "t-modal-out pointer-events-none",
            className,
          )}
          {...props}
        >
          {responsive ? (
            <div
              aria-hidden="true"
              data-slot="dialog-handle"
              className="mx-auto mb-1 h-1.5 w-10 shrink-0 rounded-full bg-muted-foreground/25 sm:hidden"
            />
          ) : null}
          {children}
          {showCloseButton ? (
            <button
              type="button"
              data-slot="dialog-close"
              onClick={() => setOpen(false)}
              className="absolute top-4 right-4 rounded-xs opacity-70 ring-offset-background motion-safe:transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-none disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
            >
              <XIcon />
              <span className="sr-only">Close</span>
            </button>
          ) : null}
        </div>
      </div>
    </DialogPortal>
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        "flex flex-col gap-2 text-center sm:text-left",
        className,
      )}
      {...props}
    />
  );
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}

function DialogTitle({ className, ...props }: React.ComponentProps<"h2">) {
  const { titleId } = useDialog();
  return (
    <h2
      id={titleId}
      data-slot="dialog-title"
      className={cn("text-lg leading-none font-semibold", className)}
      {...props}
    />
  );
}

function DialogDescription({ className, ...props }: React.ComponentProps<"p">) {
  const { descriptionId } = useDialog();
  return (
    <p
      id={descriptionId}
      data-slot="dialog-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

type AlertDialogContextValue = {
  open: boolean;
  present: boolean;
  setOpen: (open: boolean) => void;
  titleId: string;
  descriptionId: string;
};

const AlertDialogContext = React.createContext<AlertDialogContextValue | null>(
  null,
);

function useAlertDialog() {
  const ctx = React.useContext(AlertDialogContext);
  if (!ctx) {
    throw new Error(
      "AlertDialog components must be used within <AlertDialog>",
    );
  }
  return ctx;
}

type AlertDialogProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
};

function AlertDialog({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}: AlertDialogProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolled;
  const [present, setPresent] = React.useState(open);
  if (open && !present) setPresent(true);
  const titleId = React.useId();
  const descriptionId = React.useId();

  React.useEffect(() => {
    if (open) return;
    const id = setTimeout(() => setPresent(false), 160);
    return () => clearTimeout(id);
  }, [open]);

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolled(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  React.useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  return (
    <AlertDialogContext.Provider
      value={{ open, present, setOpen, titleId, descriptionId }}
    >
      {children}
    </AlertDialogContext.Provider>
  );
}

function AlertDialogTrigger({
  asChild = false,
  onClick,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const { setOpen } = useAlertDialog();
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      type={asChild ? undefined : "button"}
      data-slot="alert-dialog-trigger"
      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        if (!e.defaultPrevented) setOpen(true);
      }}
      {...props}
    />
  );
}

function AlertDialogPortal({ children }: { children: React.ReactNode }) {
  const { present } = useAlertDialog();
  if (!present || typeof document === "undefined") return null;
  return createPortal(children, document.body);
}

function AlertDialogOverlay({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const { open } = useAlertDialog();
  return (
    <div
      data-slot="alert-dialog-overlay"
      data-state={open ? "open" : "closed"}
      className={cn(
        "fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px]",
        open ? "t-overlay-in" : "t-overlay-out pointer-events-none",
        className,
      )}
      {...props}
    />
  );
}

function AlertDialogContent({
  className,
  children,
  responsive = true,
  ...props
}: React.ComponentProps<"div"> & {
  responsive?: boolean;
}) {
  const { open, titleId, descriptionId } = useAlertDialog();

  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <div
        data-slot="alert-dialog-positioner"
        className={cn(
          "pointer-events-none fixed inset-0 z-50 flex justify-center",
          responsive ? "items-end p-0 sm:items-center sm:p-4" : "items-center p-4",
        )}
      >
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={descriptionId}
          data-slot="alert-dialog-content"
          data-state={open ? "open" : "closed"}
          data-responsive={responsive ? "true" : undefined}
          className={cn(
            "pointer-events-auto relative grid max-h-[85dvh] w-full gap-4 overflow-y-auto border border-black/[0.08] bg-background shadow-[0_16px_48px_rgba(0,0,0,0.16)] ring-1 ring-black/[0.04] dark:border-white/[0.1] dark:shadow-[0_16px_48px_rgba(0,0,0,0.6)] dark:ring-white/[0.08]",
            responsive
              ? "rounded-t-[24px] rounded-b-none border-x-0 border-b-0 px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:max-w-lg sm:rounded-2xl sm:border sm:p-6"
              : "max-w-lg rounded-2xl p-6",
            open
              ? responsive
                ? "t-dialog-responsive-in"
                : "t-modal-in"
              : responsive
                ? "t-dialog-responsive-out pointer-events-none"
                : "t-modal-out pointer-events-none",
            className,
          )}
          {...props}
        >
          {responsive ? (
            <div
              aria-hidden="true"
              data-slot="alert-dialog-handle"
              className="mx-auto mb-1 h-1.5 w-10 shrink-0 rounded-full bg-muted-foreground/25 sm:hidden"
            />
          ) : null}
          {children}
        </div>
      </div>
    </AlertDialogPortal>
  );
}

function AlertDialogHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn(
        "flex flex-col gap-2 text-center sm:text-left",
        className,
      )}
      {...props}
    />
  );
}

function AlertDialogFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}

function AlertDialogTitle({
  className,
  ...props
}: React.ComponentProps<"h2">) {
  const { titleId } = useAlertDialog();
  return (
    <h2
      id={titleId}
      data-slot="alert-dialog-title"
      className={cn("text-lg font-semibold", className)}
      {...props}
    />
  );
}

function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  const { descriptionId } = useAlertDialog();
  return (
    <p
      id={descriptionId}
      data-slot="alert-dialog-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

function AlertDialogAction({
  className,
  onClick,
  ...props
}: React.ComponentProps<"button">) {
  const { setOpen } = useAlertDialog();
  return (
    <button
      type="button"
      data-slot="alert-dialog-action"
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) setOpen(false);
      }}
      className={cn(buttonVariants(), className)}
      {...props}
    />
  );
}

function AlertDialogCancel({
  className,
  onClick,
  ...props
}: React.ComponentProps<"button">) {
  const { setOpen } = useAlertDialog();
  return (
    <button
      type="button"
      data-slot="alert-dialog-cancel"
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) setOpen(false);
      }}
      className={cn(buttonVariants({ variant: "outline" }), className)}
      {...props}
    />
  );
}

export {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
};
