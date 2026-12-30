"use client";

import { usePathname } from "next/navigation";
import { splitLocale } from "@/lib/i18n/config";

export function useLocalPath(): string {
  return splitLocale(usePathname()).path;
}
