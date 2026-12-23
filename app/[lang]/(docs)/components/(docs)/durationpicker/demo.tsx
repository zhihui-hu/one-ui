"use client";

import DurationPicker from "@/components/ui/duration-picker";
import { useI18n } from "@/components/i18n/I18nProvider";

export default function DurationPickerPage() {
  const { m } = useI18n();
  const t = m.demos.durationpicker;

  return (
    <div className="flex h-full flex-col items-center justify-center p-4">
      <div className="rounded-[24px] bg-background px-7 py-6 shadow-sm ring-1 ring-black/[0.04] dark:bg-[#1a1a1d] dark:ring-white/[0.08]">
        <DurationPicker
          hoursLabel={t.hours}
          minutesLabel={t.minutes}
          labels={t.labels}
        />
      </div>
    </div>
  );
}
