import ComponentDetailLayout from "@/components/gallery/ComponentDetailLayout";
import { I18nScope } from "@/components/i18n/I18nProvider";
import { getMessages } from "@/lib/i18n/messages";
import { resolveLocale, type LocaleParams } from "@/lib/i18n/params";

export default async function ComponentDocsLayout({
  children,
  params,
}: {
  children: React.ReactNode;
} & LocaleParams) {
  const lang = await resolveLocale(params);
  const messages = getMessages(lang);

  return (
    <I18nScope
      components={lang === "en" ? undefined : messages.components}
      demos={messages.demos}
    >
      <ComponentDetailLayout>{children}</ComponentDetailLayout>
    </I18nScope>
  );
}
