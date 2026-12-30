"use client";

import { Component, type ReactNode } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";

export default function PreviewFallback() {
  const { m } = useI18n();
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-white dark:bg-neutral-950">
      <div className="absolute inset-x-[-25%] bottom-[-40%] top-1/4 bg-[radial-gradient(circle_at_50%_100%,var(--brand),transparent_65%)] opacity-[0.22] dark:opacity-40" />
      <span className="relative rounded-full bg-black/[0.04] px-3.5 py-1.5 font-runde text-xs font-medium text-neutral-500 shadow-[inset_0_1px_0_0_rgba(0,0,0,0.06)] dark:bg-white/[0.06] dark:text-white/60 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)]">
        {m.common.recordingSoon}
      </span>
    </div>
  );
}

export class PreviewBoundary extends Component<
  { children: ReactNode; fallback?: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback ?? <PreviewFallback />;
    return this.props.children;
  }
}
