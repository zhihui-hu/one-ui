"use client";

import { useState } from "react";
import PreviewCard from "@/components/catalog/PreviewCard";
import LiveComponentPreview from "@/components/demos/LiveComponentPreview";
import { componentSlug, type ComponentItem } from "@/lib/components";
import { cn } from "@/lib/utils";

export default function ComponentCard({
  item,
  large = false,
  className,
}: {
  item: ComponentItem;
  large?: boolean;
  className?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const slug = componentSlug(item.href);

  return (
    <PreviewCard
      variant="featured"
      id={slug}
      title={item.name}
      path={item.href}
      playing={playing}
      onPlayingChange={setPlaying}
      className={cn(large && "lg:aspect-auto lg:h-full", className)}
    >
      <LiveComponentPreview slug={slug} compact />
    </PreviewCard>
  );
}
