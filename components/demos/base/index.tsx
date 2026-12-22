"use client";

import type * as React from "react";
import { Card } from "@/components/ui/card";
import { useIsMobile } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";
import { feedbackDemos } from "./feedback-demos";
import { formDemos } from "./form-demos";
import { layoutDemos } from "./layout-demos";
import { overlayDemos } from "./overlay-demos";

const ALL_BASE_DEMOS: Record<string, React.ComponentType> = {
  ...formDemos,
  ...layoutDemos,
  ...feedbackDemos,
  ...overlayDemos,
};

export function hasBaseDemo(slug: string) {
  return slug in ALL_BASE_DEMOS;
}

export function BaseComponentDemo({ slug }: { slug: string }) {
  const Demo = ALL_BASE_DEMOS[slug];
  if (!Demo) return null;
  return <Demo />;
}

const previewCards: Partial<Record<string, string>> = {
  separator: "w-full max-w-sm",
  "scroll-area": "w-full max-w-64",
  table: "w-full max-w-lg",
  item: "w-full max-w-lg",
  empty: "w-full max-w-sm",
  skeleton: "w-full max-w-xs",
  accordion: "w-full max-w-lg",
  progress: "w-full max-w-sm",
  pagination: "w-full max-w-[25rem]",
  breadcrumb: "w-fit",
  checkbox: "w-fit",
  switch: "w-fit",
  "radio-group": "w-fit",
  kbd: "w-fit",
};

export function BaseComponentPreview({ slug }: { slug: string }) {
  const mobile = useIsMobile();
  const width = previewCards[slug];
  const demo = <BaseComponentDemo slug={slug} />;
  if (mobile || !width) return demo;

  return (
    <div className="flex size-full flex-col overflow-y-auto p-3">
      <Card
        className={cn(
          "my-auto max-w-full shrink-0 self-center [--border:color-mix(in_oklab,var(--foreground)_16%,transparent)]",
          width,
        )}
        style={{ padding: 0 }}
      >
        {demo}
      </Card>
    </div>
  );
}
