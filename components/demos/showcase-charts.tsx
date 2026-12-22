"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

export const demos: Record<string, ComponentType<{ isZh?: boolean }>> = {
  "image-compare": dynamic(() => import("@/components/blocks/examples/image-compare-01")),
  "signature-pad": dynamic(() => import("@/components/blocks/examples/signature-pad-01")),
  "tick-slider": dynamic(() => import("@/components/blocks/examples/wake-slider-01")),
  "card-stack": dynamic(() => import("@/components/blocks/examples/card-swap-01")),
  "tilt-card": dynamic(() => import("@/components/blocks/examples/metallic-card-01")),
  "dot-field": dynamic(() => import("@/components/blocks/examples/dot-cube-01")),
  "donut-chart": dynamic(() => import("@/components/blocks/examples/budget-donut-01")),
  "stacked-bar-chart": dynamic(() => import("@/components/blocks/examples/stacked-bars-01")),
};
