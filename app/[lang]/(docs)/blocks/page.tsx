import { redirect } from "next/navigation";
import { BLOCK_NAV_ITEMS } from "@/lib/catalog-modules";
import { localizePath } from "@/lib/i18n/config";
import { resolveLocale, type LocaleParams } from "@/lib/i18n/params";

export default async function BlocksPage({ params }: LocaleParams) {
  const lang = await resolveLocale(params);
  redirect(localizePath(BLOCK_NAV_ITEMS[0].href, lang));
}
