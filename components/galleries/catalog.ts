import { effectPages } from "@/components/effects/catalog";
import { soundCategories, soundPages } from "@/components/sounds/catalog";

export const galleries = [
  {
    id: "sounds",
    path: "/sounds",
    items: soundCategories,
    count: soundPages.length,
    keywords: "sounds audio 音效 声音",
  },
  {
    id: "effects",
    path: "/effects",
    items: effectPages,
    count: effectPages.length,
    keywords: "effects animation 动效 动画",
  },
] as const;

export type GalleryId = (typeof galleries)[number]["id"];

export const galleryPages = [
  ...soundCategories.map((item) => ({ ...item, gallery: "sounds" as const })),
  ...soundPages.map((item) => ({ ...item, gallery: "sounds" as const })),
  ...effectPages.map((item) => ({ ...item, gallery: "effects" as const })),
];
