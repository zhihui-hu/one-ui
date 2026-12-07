"use client";

import { useActiveComponent, useLocalPath } from "@/components/i18n/useComponents";
import { cn } from "@/lib/utils";
import MobileSidebar from "./MobileSidebar";
import DescriptionContent from "../Description/DescriptionContent";
import SourceSection from "../Description/SourceSection";

const CARD = "rounded-[calc(32px*var(--corner-scale))] bg-card";

export default function MobileShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const item = useActiveComponent();
  const pathname = useLocalPath();
  const isPreview = pathname.startsWith("/components/");

  return (
    <div
      key={pathname}
      className="no-scrollbar h-full overflow-x-hidden overflow-y-auto"
    >
      <div className="flex flex-col gap-2 pb-2">
        <div
          className={cn(
            CARD,
            "relative shrink-0 p-4",
            isPreview
              ? "h-[88svh]"
              : "min-h-[calc(100svh-1rem)] border border-border bg-background",
          )}
        >
          <MobileSidebar />
          {children}
        </div>

        {isPreview && (
          <>
            <div className={cn(CARD, "p-4")}></div>
            <div className={cn(CARD, "p-6")}>
              <DescriptionContent item={item} showSourceHint={false} />
            </div>
          </>
        )}

        {item?.registry && (
          <div className={cn(CARD, "p-6")}>
            <SourceSection key={item.registry} registry={item.registry} />
          </div>
        )}
      </div>
    </div>
  );
}
