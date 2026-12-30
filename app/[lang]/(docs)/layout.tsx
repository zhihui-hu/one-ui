import SidebarShell from "@/components/Sidebar/SidebarShell";
import { GallerySettings } from "@/components/galleries/Settings";
import { RouteTransitionProvider } from "@/components/catalog/RouteTransition";
import { I18nScope } from "@/components/i18n/I18nProvider";
import { getComponentNameTranslations } from "@/lib/i18n/messages";
import { resolveLocale, type LocaleParams } from "@/lib/i18n/params";

export default async function DocumentationLayout({
  children,
  params,
}: {
  children: React.ReactNode;
} & LocaleParams) {
  const lang = await resolveLocale(params);
  const componentNames =
    lang === "en" ? undefined : getComponentNameTranslations(lang);

  const content = (
    <div
      data-slot="component-docs"
      className="h-dvh overflow-hidden bg-background md:p-2"
    >
      <RouteTransitionProvider>
        <GallerySettings>
          <SidebarShell>{children}</SidebarShell>
        </GallerySettings>
      </RouteTransitionProvider>
    </div>
  );

  return componentNames ? (
    <I18nScope components={componentNames}>{content}</I18nScope>
  ) : (
    content
  );
}
