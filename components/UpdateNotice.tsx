"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useI18n } from "@/components/i18n/I18nProvider";
import {
  isUpdateSnoozed,
  snoozeUpdateForToday,
  startAppUpdateCheck,
} from "@/lib/app-update";

const DynamicNotice = dynamic(() => import("@/components/ui/update-notice"), {
  ssr: false,
});

export default function UpdateNotice() {
  const { m } = useI18n();
  const [detected, setDetected] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    return startAppUpdateCheck(() => {
      if (!isUpdateSnoozed()) {
        setLoaded(true);
        setDetected(true);
      }
    });
  }, []);

  if (!loaded) return null;

  return (
    <DynamicNotice
      open={detected}
      labels={m.common.update}
      onLater={() => {
        snoozeUpdateForToday();
        setDetected(false);
      }}
    />
  );
}
