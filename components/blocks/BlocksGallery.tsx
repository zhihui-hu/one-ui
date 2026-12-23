"use client";

import type { Block } from "@/lib/blocks";
import BlockDetailStage from "./BlockDetailStage";

export default function BlocksGallery({ block }: { block: Block }) {
  return <BlockDetailStage block={block} />;
}
