"use client";

import { DeleteButton } from "@/components/ui/delete-button";
import { useI18n } from "@/components/i18n/I18nProvider";

export default function DeleteButtonPage() {
  const { m } = useI18n();

  const simulate = () => new Promise<void>((resolve) => window.setTimeout(resolve, 480));

  return (
    <div className="flex h-full items-center justify-center p-4">
      <div className="rounded-[24px] bg-background px-7 py-6 shadow-sm ring-1 ring-black/[0.04] dark:bg-[#1a1a1d] dark:ring-white/[0.08]">
        <DeleteButton onConfirm={simulate} onUndo={simulate} labels={m.demos.deletebutton.labels} />
      </div>
    </div>
  );
}
