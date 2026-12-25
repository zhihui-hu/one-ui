"use client";

import Link from "next/link";
import { useI18n } from "@/components/i18n/I18nProvider";
import { ErrorAction } from "./ErrorPage";

export default function CtaLink({
  href,
  label,
  primary,
}: {
  href: string;
  label: string;
  primary?: boolean;
}) {
  const { href: localize } = useI18n();

  return (
    <ErrorAction primary={primary}>
      <Link href={localize(href)}>{label}</Link>
    </ErrorAction>
  );
}
