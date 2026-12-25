"use client";

import { useRef } from "react";
import { GlassTabs } from "@/components/ui/glass-tab-bar";
import { motion, useDragControls, useReducedMotion } from "motion/react";
import { GripVertical } from "lucide-react";
import MatrixOrb, { type MatrixOrbState } from "@/components/ui/matrix-orb";
import { usePreviewControl } from "@/components/preview/PreviewControls";
import { useI18n } from "@/components/i18n/I18nProvider";

const STATES: MatrixOrbState[] = ["idle", "listening", "thinking"];

export default function MatrixOrbPage() {
  const { m, lang } = useI18n();
  const t = m.demos.matrixorb;
  const [state, setState] = usePreviewControl("state", "listening");
  const previewRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const dragControls = useDragControls();

  return (
    <div
      ref={previewRef}
      className="relative flex h-full items-center justify-center"
    >
      <MatrixOrb state={state as MatrixOrbState} size={200} labels={t.states} />
      <motion.div
        drag
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={previewRef}
        dragMomentum={false}
        dragElastic={0}
        whileDrag={reduce ? undefined : { scale: 1.03 }}
        className="absolute inset-x-0 bottom-4 mx-auto flex w-fit max-w-full items-center gap-1 rounded-full border border-black/[0.06] bg-muted p-1 shadow-xl backdrop-blur dark:border-transparent dark:border-apple"
      >
        <span
          onPointerDown={(event) => dragControls.start(event)}
          className="shrink-0 cursor-grab touch-none pr-0.5 pl-1 text-foreground/30 transition-colors hover:text-foreground/60 active:cursor-grabbing"
          aria-hidden
        >
          <GripVertical className="h-5 w-5" />
        </span>

        <GlassTabs
          aria-label={lang === "zh" ? "光球状态" : "Orb state"}
          size="sm"
          value={state}
          onValueChange={setState}
          options={STATES.map((value) => ({ value, label: t.states[value] }))}
          className="min-w-0 [&>button]:px-2 sm:[&>button]:px-3"
        />
      </motion.div>
    </div>
  );
}
