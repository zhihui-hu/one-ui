"use client";

import { DeleteButton } from "@/components/ui/delete-button";
import { useI18n } from "@/components/i18n/I18nProvider";

export default function DeleteButtonPage() {
  const { m } = useI18n();

  const simulate = () => new Promise<void>((resolve) => window.setTimeout(resolve, 480));

  return (
    <div className="flex h-full items-center justify-center">
      <DeleteButton onConfirm={simulate} onUndo={simulate} labels={m.demos.deletebutton.labels} />
    </div>
  );
}
