"use client";

import { useId } from "react";
import { ImageCompare } from "@/components/ui/image-compare";

export default function ImageCompareBlock({ isZh = false }: { isZh?: boolean }) {
  const sun = useId();
  const xray = useId();
  return (
    <ImageCompare
      aria-label={isZh ? "前后对比滑块" : "Image comparison"}
      beforeLabel={isZh ? "原图" : "Before"}
      afterLabel={isZh ? "成片" : "After"}
      className="mx-auto aspect-[300/380] max-w-[300px] rounded-[26px] drop-shadow-[0_8px_24px_rgba(0,0,0,0.12)] dark:drop-shadow-[0_12px_30px_rgba(0,0,0,0.5)]"
      before={
        <div
          className="absolute inset-0 bg-[#141519]"
        >
          <svg viewBox="0 0 300 380" className="size-full" aria-hidden="true">
            <defs>
              <radialGradient id={xray} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="195" cy="118" r="76" fill={`url(#${xray})`} />
            <circle
              cx="195"
              cy="118"
              r="24"
              fill="none"
              stroke="#E2E8F0"
              strokeOpacity="0.85"
              strokeWidth="1.5"
            />
            <path
              d="M0 264 Q56 196 120 236 T240 176 L300 212 L300 380 L0 380 Z"
              fill="#94A3B8"
              fillOpacity="0.14"
              stroke="#CBD5E1"
              strokeOpacity="0.55"
              strokeWidth="1.5"
            />
            <path
              d="M0 302 Q78 232 162 282 T300 248 L300 380 L0 380 Z"
              fill="#E2E8F0"
              fillOpacity="0.08"
              stroke="#94A3B8"
              strokeOpacity="0.45"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
          </svg>
        </div>
      }
      after={
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(160deg, #1E1B4B 0%, #4338CA 34%, #EC4899 70%, #FDBA74 100%)",
          }}
        >
          <svg viewBox="0 0 300 380" className="size-full" aria-hidden="true">
            <defs>
              <radialGradient id={sun} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.96" />
                <stop offset="55%" stopColor="#FB923C" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="195" cy="118" r="76" fill={`url(#${sun})`} />
            <circle cx="195" cy="118" r="24" fill="#FEF9C3" />
            <path
              d="M0 264 Q56 196 120 236 T240 176 L300 212 L300 380 L0 380 Z"
              fill="#312E81"
              fillOpacity="0.54"
            />
            <path
              d="M0 302 Q78 232 162 282 T300 248 L300 380 L0 380 Z"
              fill="#0F172A"
              fillOpacity="0.78"
            />
          </svg>
        </div>
      }
    />
  );
}
