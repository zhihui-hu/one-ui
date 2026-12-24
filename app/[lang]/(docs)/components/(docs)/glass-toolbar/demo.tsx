"use client";

import { useState } from "react";
import {
  Bell,
  Bookmark,
  Brush,
  Crop,
  Layers,
  Share,
  SlidersHorizontal,
} from "lucide-react";

import { useI18n } from "@/components/i18n/I18nProvider";
import {
  GlassToolbar,
  GlassToolbarButton,
  GlassToolbarSeparator,
} from "@/components/liquid-glass/glass-toolbar";

type Tool = "brush" | "crop" | "adjust" | "layers";

export default function Demo() {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const [tool, setTool] = useState<Tool>("brush");
  const [bookmarked, setBookmarked] = useState(true);
  const [unread, setUnread] = useState(3);

  return (
    <div className="grid h-full place-items-center px-6 py-8">
      <div className="relative flex aspect-4/3 w-full max-w-lg flex-col items-center justify-end overflow-hidden rounded-3xl bg-linear-to-tr from-[#1e3c72] via-[#2a5298] to-[#f472b6] p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-6 left-10 size-44 rounded-full bg-[#fbbf24]/80 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-8 bottom-12 size-48 rounded-full bg-[#34d399]/75 blur-2xl"
        />

        <div className="relative z-10 mb-auto pt-4 text-center text-white">
          <p className="text-xs font-medium tracking-wider uppercase opacity-80">
            {zh ? "当前工具" : "Active Tool"}
          </p>
          <p className="mt-1 text-2xl font-semibold capitalize drop-shadow-xs">{tool}</p>
        </div>

        <GlassToolbar aria-label={zh ? "编辑工具栏" : "Editing toolbar"} className="relative z-10">
          <GlassToolbarButton
            active={tool === "brush"}
            tooltip={zh ? "画笔" : "Brush"}
            onClick={() => setTool("brush")}
          >
            <Brush />
          </GlassToolbarButton>
          <GlassToolbarButton
            active={tool === "crop"}
            tooltip={zh ? "裁剪" : "Crop"}
            onClick={() => setTool("crop")}
          >
            <Crop />
          </GlassToolbarButton>
          <GlassToolbarButton
            active={tool === "adjust"}
            tooltip={zh ? "调色" : "Adjust"}
            onClick={() => setTool("adjust")}
          >
            <SlidersHorizontal />
          </GlassToolbarButton>
          <GlassToolbarButton
            active={tool === "layers"}
            tooltip={zh ? "图层" : "Layers"}
            onClick={() => setTool("layers")}
          >
            <Layers />
          </GlassToolbarButton>

          <GlassToolbarSeparator />

          <GlassToolbarButton
            active={bookmarked}
            tooltip={zh ? "收藏" : "Bookmark"}
            onClick={() => setBookmarked((v) => !v)}
          >
            <Bookmark />
          </GlassToolbarButton>
          <GlassToolbarButton
            badge={unread > 0 ? unread : false}
            tooltip={zh ? "通知" : "Notifications"}
            onClick={() => setUnread((n) => (n > 0 ? 0 : 3))}
          >
            <Bell />
          </GlassToolbarButton>
          <GlassToolbarButton tooltip={zh ? "导出" : "Share"}>
            <Share />
          </GlassToolbarButton>
        </GlassToolbar>
      </div>
    </div>
  );
}
