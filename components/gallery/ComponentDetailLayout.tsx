"use client";

import type { ReactNode } from "react";
import ComponentDetailStage from "@/components/gallery/ComponentDetailStage";
import { useActiveComponent } from "@/components/i18n/useComponents";

export default function ComponentDetailLayout({
  children,
}: {
  children: ReactNode;
}) {
  const item = useActiveComponent();

  if (!item) {
    return (
      <div className="flex h-full w-full items-center justify-center p-6">
        {children}
      </div>
    );
  }

  return <ComponentDetailStage item={item} preview={children} />;
}
