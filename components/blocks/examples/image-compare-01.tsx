"use client";

import { ImageCompare } from "@/components/ui/image-compare";

export default function ImageCompareBlock({ isZh = false }: { isZh?: boolean }) {
  return (
    <ImageCompare
      aria-label={isZh ? "前后对比滑块" : "Image comparison"}
      beforeLabel={isZh ? "原图" : "Before"}
      afterLabel={isZh ? "调色后" : "After"}
      className="mx-auto aspect-[4/3] max-w-[560px] rounded-[24px] drop-shadow-[0_8px_24px_rgba(0,0,0,0.12)] dark:drop-shadow-[0_12px_30px_rgba(0,0,0,0.5)]"
      before={
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src="/assets/demos/compare-before.jpg"
          alt={isZh ? "调色前的阴天雪山建筑原图" : "Flat overcast alpine pavilion before grading"}
          draggable={false}
          className="size-full object-cover"
        />
      }
      after={
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src="/assets/demos/compare-after.jpg"
          alt={isZh ? "黄金时刻调色后的雪山建筑成片" : "Golden hour graded alpine pavilion"}
          draggable={false}
          className="size-full object-cover"
        />
      }
    />
  );
}
