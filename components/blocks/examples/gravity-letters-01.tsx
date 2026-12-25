"use client";

import { useRef } from "react";
import GravityLetters from "@/components/ui/gravity-letters";
import ColorSwatches from "@/components/preview/ColorSwatches";
import { usePreviewControl } from "@/components/preview/PreviewControls";
import { useI18n } from "@/components/i18n/I18nProvider";

export default function GravityLettersPage() {
  const { m } = useI18n();
  const [color] = usePreviewControl("color", "currentColor");
  const previewRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={previewRef}
      className="@container relative flex h-full w-full items-center justify-center p-4"
    >
      <GravityLetters
        color={color}
        type="both"
        data-interactive
        className="h-[min(26rem,calc(100%-1.5rem))] w-full max-w-xl rounded-3xl border border-foreground/15 bg-background/60 dark:border-foreground/12"
      >
        <div className="pointer-events-none flex h-full items-center justify-center">
          <span className="text-sm font-medium text-foreground/45">
            {m.demos.gravityletters.hint}
          </span>
        </div>
      </GravityLetters>

      <ColorSwatches
        draggable
        constraintsRef={previewRef}
        className="absolute bottom-4 inset-x-0 mx-auto hidden w-fit rounded-2xl bg-muted px-4 py-2.5 shadow-xl backdrop-blur @[36rem]:flex"
      />
    </div>
  );
}
