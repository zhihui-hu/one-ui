"use client";

import type * as React from "react";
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
