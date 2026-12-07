import GuidePage, { guideMetadata } from "@/components/GuidePage";
import { resolveLocale, type LocaleParams } from "@/lib/i18n/params";

export async function generateMetadata({ params }: LocaleParams) {
  return guideMetadata("building", await resolveLocale(params));
}

export default async function Page({ params }: LocaleParams) {
  return <GuidePage page="building" lang={await resolveLocale(params)} />;
}
