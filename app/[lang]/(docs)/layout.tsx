import SidebarShell from "@/components/Sidebar/SidebarShell";

export default function DocumentationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      data-slot="component-docs"
      className="h-screen overflow-hidden bg-background p-2"
    >
      <SidebarShell>{children}</SidebarShell>
    </div>
  );
}
