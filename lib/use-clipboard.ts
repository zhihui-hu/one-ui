"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { playSound } from "@/lib/sounds";

export async function writeClipboard(value: string): Promise<boolean> {
  if (typeof document === "undefined") return false;
  try {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(value);
        return true;
      } catch {
        if (!document.queryCommandSupported?.("copy")) return false;
      }
    }
    const target = document.activeElement;
    const selection = document.getSelection();
    const range = selection?.rangeCount ? selection.getRangeAt(0).cloneRange() : null;
    const field = document.createElement("textarea");
    field.value = value;
    field.style.cssText = "position:fixed;inset:0 auto auto 0;opacity:0;pointer-events:none";
    field.readOnly = true;
    document.body.appendChild(field);
    try {
      field.select();
      return document.execCommand("copy");
    } finally {
      field.remove();
      if (target instanceof HTMLElement) target.focus({ preventScroll: true });
      if (range && selection) {
        selection.removeAllRanges();
        selection.addRange(range);
      }
    }
  } catch {
    return false;
  }
}

export function useClipboard(resetAfter = 1600) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const sequence = useRef(0);
  useEffect(() => () => {
    sequence.current++;
    window.clearTimeout(timer.current);
  }, []);

  const copy = useCallback(async (value: string) => {
    const id = ++sequence.current;
    const ok = await writeClipboard(value);
    if (sequence.current !== id) return ok;
    window.clearTimeout(timer.current);
    setCopied(ok);
    if (ok) {
      playSound("copy", { volume: 0.7 });
      timer.current = window.setTimeout(() => setCopied(false), resetAfter);
    }
    return ok;
  }, [resetAfter]);

  return { copied, copy };
}
