"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

type OverlayOptions = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export type OverlayProps = OverlayOptions & { children: ReactNode };

export function useOverlay(
  { open: controlledOpen, defaultOpen = false, onOpenChange }: OverlayOptions,
  exitMs = 160,
) {
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const controlled = controlledOpen !== undefined;
  const open = controlled ? controlledOpen : uncontrolled;
  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);

  useEffect(() => {
    if (open || !present) return;
    const timer = setTimeout(() => setPresent(false), exitMs);
    return () => clearTimeout(timer);
  }, [open, present, exitMs]);

  const setOpen = useCallback(
    (next: boolean) => {
      if (!controlled) setUncontrolled(next);
      onOpenChange?.(next);
    },
    [controlled, onOpenChange],
  );

  return { open, present, setOpen };
}

let openModalCount = 0;
let originalOverflow = "";

export function useModalOverlay(options: OverlayOptions, exitMs?: number) {
  const { open, present, setOpen } = useOverlay(options, exitMs);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (!open) return;
    if (openModalCount === 0) {
      originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    openModalCount++;
    return () => {
      openModalCount--;
      if (openModalCount === 0) document.body.style.overflow = originalOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, setOpen]);

  return { open, present, setOpen, titleId, descriptionId };
}

export function useAnchoredOverlay(
  options: OverlayOptions = {},
  triggerRef?: RefObject<HTMLButtonElement | null>,
) {
  const { open, present, setOpen } = useOverlay(options);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (rootRef.current?.contains(target) || triggerRef?.current?.contains(target)) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef?.current?.focus();
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, setOpen, triggerRef]);

  return { open, present, setOpen, rootRef };
}

export type ModalOverlay = ReturnType<typeof useModalOverlay>;
export type AnchoredOverlay = ReturnType<typeof useAnchoredOverlay>;
