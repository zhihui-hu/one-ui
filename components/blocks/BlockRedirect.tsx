"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useI18n } from "@/components/i18n/I18nProvider";
import { BLOCKS, type Block } from "@/lib/blocks";

export default function BlockRedirect({ first }: { first: Block }) {
  const { href, lang } = useI18n();
  const router = useRouter();

  useEffect(() => {
    // old links identify the block by hash, even if it has since changed groups
    const id = window.location.hash.slice(1);
    const block = BLOCKS.find((item) => item.id === id) ?? first;
    router.replace(href(block.href));
  }, [first, href, router]);

  return <Link href={href(first.href)}>{first.title[lang]}</Link>;
}
