"use client";

import { useIsMobile } from "@/lib/use-media-query";
import { IconControlsProvider } from "@/components/icons/IconControlsContext";
import DesktopShell from "./DesktopShell";
import MobileShell from "./MobileShell";
import { PreviewControlsProvider } from "../preview/PreviewControls";

export default function SidebarShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const isMobile = useIsMobile();

  return (
    <PreviewControlsProvider>
      <IconControlsProvider>
        {isMobile ? (
          <MobileShell>{children}</MobileShell>
        ) : (
          <DesktopShell>{children}</DesktopShell>
        )}
      </IconControlsProvider>
    </PreviewControlsProvider>
  );
}
