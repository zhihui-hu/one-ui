"use client";

import { useId } from "react";
import { Squircle } from "@squircle-js/react";
import { CardStack } from "@/components/ui/card-stack";

type DeckCard = {
  id: string;
  label: { en: string; zh: string };
  bg: string;
};

const CARDS: DeckCard[] = [
  { id: "wings", label: { en: "Wings", zh: "羽翼" }, bg: "#2B538C" },
  { id: "mountain", label: { en: "Mountain", zh: "山脊" }, bg: "#4F82D8" },
  { id: "bloom", label: { en: "Bloom", zh: "花影" }, bg: "#ECECEF" },
  { id: "peak", label: { en: "Peak", zh: "云峰" }, bg: "#648BCE" },
];

function CardArtwork({ id }: { id: string }) {
  const paint = useId();
  if (id === "wings") {
    return (
      <svg viewBox="0 0 220 270" className="size-full" aria-hidden="true">
        <defs>
          <filter id={paint} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>
        <rect width="220" height="270" fill="#284E82" />
        <g filter={`url(#${paint})`}>
          <ellipse cx="62" cy="118" rx="68" ry="52" transform="rotate(24 62 118)" fill="#84CC16" fillOpacity="0.82" />
          <ellipse cx="158" cy="118" rx="68" ry="52" transform="rotate(-24 158 118)" fill="#84CC16" fillOpacity="0.82" />
          <ellipse cx="52" cy="72" rx="54" ry="26" transform="rotate(18 52 72)" fill="#F472B6" fillOpacity="0.72" />
          <ellipse cx="168" cy="72" rx="54" ry="26" transform="rotate(-18 168 72)" fill="#F472B6" fillOpacity="0.72" />
          <ellipse cx="110" cy="134" rx="58" ry="62" fill="#F8FAFC" fillOpacity="0.92" />
          <ellipse cx="78" cy="212" rx="22" ry="62" transform="rotate(14 78 212)" fill="#E0F2FE" fillOpacity="0.9" />
          <ellipse cx="142" cy="212" rx="22" ry="62" transform="rotate(-14 142 212)" fill="#E0F2FE" fillOpacity="0.9" />
        </g>
        <path d="M98 44 Q110 66 122 44 L116 86 Q110 92 104 86 Z" fill="#1E3A1E" />
      </svg>
    );
  }
  if (id === "mountain") {
    return (
      <svg viewBox="0 0 220 270" className="size-full" aria-hidden="true">
        <defs>
          <linearGradient id={paint} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5B8CE0" />
            <stop offset="100%" stopColor="#93C5FD" />
          </linearGradient>
        </defs>
        <rect width="220" height="270" fill={`url(#${paint})`} />
        <path d="M0 170 Q65 110 128 158 T220 142 L220 270 L0 270 Z" fill="#F472B6" fillOpacity="0.55" />
        <path d="M0 198 Q82 142 152 192 T220 176 L220 270 L0 270 Z" fill="#22C55E" fillOpacity="0.88" />
        <path d="M0 224 Q96 178 174 220 T220 208 L220 270 L0 270 Z" fill="#15803D" fillOpacity="0.9" />
      </svg>
    );
  }
  if (id === "bloom") {
    return (
      <svg viewBox="0 0 220 270" className="size-full" aria-hidden="true">
        <rect width="220" height="270" fill="#EFEFF2" />
        <circle cx="112" cy="126" r="68" fill="#18181B" fillOpacity="0.88" />
        <circle cx="112" cy="126" r="46" fill="#F4F4F5" />
        <circle cx="112" cy="126" r="24" fill="#F97316" />
        <ellipse cx="64" cy="64" rx="22" ry="10" transform="rotate(-32 64 64)" fill="#27272A" fillOpacity="0.7" />
        <ellipse cx="156" cy="64" rx="22" ry="10" transform="rotate(32 156 64)" fill="#27272A" fillOpacity="0.7" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 220 270" className="size-full" aria-hidden="true">
      <rect width="220" height="270" fill="#6D94D4" />
      <path d="M0 164 L78 106 L146 154 L220 96 L220 270 L0 270 Z" fill="#F472B6" fillOpacity="0.85" />
      <path d="M0 192 L92 134 L164 184 L220 144 L220 270 L0 270 Z" fill="#FDF2F8" fillOpacity="0.82" />
      <circle cx="164" cy="62" r="24" fill="#FEF08A" fillOpacity="0.9" />
    </svg>
  );
}

export default function CardSwapBlock({ isZh = false }: { isZh?: boolean }) {
  return (
    <CardStack
      aria-label={isZh ? "切换卡片" : "Next card"}
      cards={CARDS.map((card) => ({
        id: card.id,
        label: isZh ? card.label.zh : card.label.en,
        content: (
          <Squircle asChild cornerRadius={24} cornerSmoothing={1}>
            <div
              style={{ backgroundColor: card.bg }}
              className="relative size-full overflow-hidden shadow-[inset_0_0_0_3.5px_rgba(255,255,255,0.98)]"
            >
              <CardArtwork id={card.id} />
              <span className="absolute bottom-3.5 left-3.5 rounded-full bg-white px-3 py-1 text-[13px] font-medium text-neutral-900">
                {isZh ? card.label.zh : card.label.en}
              </span>
            </div>
          </Squircle>
        ),
      }))}
    />
  );
}
