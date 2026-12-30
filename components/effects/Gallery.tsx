"use client";

import type { EffectKind } from "@/components/ui/visual-effect";
import EffectDetailStage from "./EffectDetailStage";
import EffectsOverview from "./EffectsOverview";

export default function Gallery({ selected }: { selected?: EffectKind }) {
  if (selected) {
    return <EffectDetailStage slug={selected} />;
  }
  return <EffectsOverview />;
}
