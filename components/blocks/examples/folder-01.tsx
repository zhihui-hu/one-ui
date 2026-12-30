"use client";

import FolderComponent from "@/components/ui/folder-component";
import { useIsMobile } from "@/lib/use-media-query";

export default function FolderComponentPage() {
  const isMobile = useIsMobile();

  return <FolderComponent size={isMobile ? "sm" : "md"} />;
}
