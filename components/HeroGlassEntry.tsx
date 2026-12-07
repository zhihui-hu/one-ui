import { useEffect, useRef } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { GlassSlideToConfirm } from "@/components/liquid-glass/glass-slide-to-confirm";
import { pullPage } from "@/components/liquid-glass/glass-sweep";

export default function HeroGlassEntry({
  onOpenDocs,
}: {
  onOpenDocs: (slider: Element) => Promise<void>;
}) {
  const { m } = useI18n();
  const control = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const slider = control.current?.querySelector('[role="slider"]');
    if (slider) return pullPage(slider, "center");
  }, []);

  function openDocs() {
    const slider = control.current?.querySelector('[role="slider"]');
    if (slider) return onOpenDocs(slider);
  }

  return (
    <div
      ref={control}
      data-sweep-keep=""
      className="-m-8 box-content w-full max-w-84 p-8 [&>[role=slider]]:h-(--hero-slide-height) md:max-w-104"
    >
      <GlassSlideToConfirm
        size="lg"
        fill={false}
        className="[&>[data-glass-slide=label]]:inset-x-(--hero-slide-height) [&>[data-glass-slide=thumb]]:size-[calc(var(--hero-slide-height)-0.5rem)] min-[375px]:text-lg min-[375px]:[&_[data-glass-slide=thumb]_svg]:size-7"
        onConfirm={openDocs}
        pendingLabel={m.home.openingDocs}
        successLabel={m.home.openingDocs}
      >
        {m.home.slideToDocs}
      </GlassSlideToConfirm>
    </div>
  );
}
