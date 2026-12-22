"use client";

import { useI18n } from "@/components/i18n/I18nProvider";
import { useActiveComponent } from "@/components/i18n/useComponents";

export default function ComponentNotFound() {
  const { m } = useI18n();
  const item = useActiveComponent();

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4">
      <h1 className="page-title">
        {item?.name ?? m.docs.component}
      </h1>
      <p className="page-intro text-muted-foreground">{m.docs.unavailable}</p>
    </div>
  );
}
