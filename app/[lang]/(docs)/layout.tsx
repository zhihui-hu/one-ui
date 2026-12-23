import SidebarShell from "@/components/Sidebar/SidebarShell";
import { GallerySettings } from "@/components/galleries/Settings";
import { RouteTransitionProvider } from "@/components/catalog/RouteTransition";

export default function DocumentationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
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
}
