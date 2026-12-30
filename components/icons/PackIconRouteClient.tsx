"use client";

import { usePathname } from "next/navigation";
import Loading from "@/components/Loading";
import IconDetailPage from "@/components/icons/IconDetailPage";
import { isIconPack } from "@/components/icons/packs";
import { splitLocale } from "@/lib/i18n/config";

function parsePackIcon(pathname: string) {
  const { path } = splitLocale(pathname);
  const match = /^\/icons\/([^/]+)\/([^/]+)\/?$/.exec(path);
  if (!match) return null;
  try {
    const pack = decodeURIComponent(match[1]);
    const name = decodeURIComponent(match[2]);
    if (!isIconPack(pack) || !name) return null;
    return { pack, name };
  } catch {
    return null;
  }
}

export default function PackIconRouteClient() {
  const pathname = usePathname();
  const parsed = parsePackIcon(pathname);
  if (!parsed) return <Loading />;
  return <IconDetailPage pack={parsed.pack} iconName={parsed.name} />;
}
