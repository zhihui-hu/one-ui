import { redirect } from "next/navigation";
import { localizePath } from "@/lib/i18n/config";
import { resolveLocale, type LocaleParams } from "@/lib/i18n/params";

export default async function Page({ params }: LocaleParams) {
  redirect(localizePath("/components/switch", await resolveLocale(params)));
}
