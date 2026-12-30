"use client";

import dynamic from "next/dynamic";

export const chartPreviews = {
  "image-compare-01": dynamic(() => import("@/components/blocks/examples/image-compare-01")),
  "signature-pad-01": dynamic(() => import("@/components/blocks/examples/signature-pad-01")),
  "card-swap-01": dynamic(() => import("@/components/blocks/examples/card-swap-01")),
  "metallic-card-01": dynamic(() => import("@/components/blocks/examples/metallic-card-01")),
  "budget-donut-01": dynamic(() => import("@/components/blocks/examples/budget-donut-01")),
  "stacked-bars-01": dynamic(() => import("@/components/blocks/examples/stacked-bars-01")),
};

export const chartDemos = {
  "image-compare": chartPreviews["image-compare-01"],
  "signature-pad": chartPreviews["signature-pad-01"],
  "card-stack": chartPreviews["card-swap-01"],
  "tilt-card": chartPreviews["metallic-card-01"],
  "donut-chart": chartPreviews["budget-donut-01"],
  "stacked-bar-chart": chartPreviews["stacked-bars-01"],
};
