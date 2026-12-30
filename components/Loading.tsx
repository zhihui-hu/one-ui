"use client";

import { useI18n } from "@/components/i18n/I18nProvider";
import { Spinner } from "@/components/ui/spinner";

export default function Loading() {
  const { m } = useI18n();

  return (
    <div className="grid size-full min-h-24 flex-1 place-items-center">
      <Spinner aria-label={m.common.loading} className="size-6 text-muted-foreground" />
    </div>
  );
}
