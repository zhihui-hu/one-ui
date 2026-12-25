"use client";

import Link from "next/link";
import PageNotFound from "@/components/blocks/examples/error-404-01";
import { useI18n } from "@/components/i18n/I18nProvider";

export default function NotFoundHero() {
  const { m, lang, href } = useI18n();
  const copy = m.common.notFound;

  return (
    <>
      <title>{`${copy.title} | One UI`}</title>
      <meta name="description" content={copy.description} />
      <PageNotFound
        isZh={lang === "zh"}
        headline={copy.headline}
        body={copy.body}
        primary={<Link href={href("/components")}>{copy.browse}</Link>}
        secondary={<Link href={href("/")}>{copy.home}</Link>}
      />
    </>
  );
}
