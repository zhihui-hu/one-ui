import type { ReactNode } from "react";
import GooeyNavbar from "@/components/GooeyNavbar";
import { GallerySettings } from "@/components/galleries/Settings";

export default function GalleryLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <GooeyNavbar />
      <div className="mx-auto w-full max-w-6xl px-5 pt-24 pb-12 sm:px-7 md:pt-28">
        <GallerySettings>{children}</GallerySettings>
      </div>
    </>
  );
}
