"use client";

import { useState } from "react";
import { Copy, Ellipsis, FolderPlus, Share2, Sparkles, Trash2 } from "lucide-react";

import { useI18n } from "@/components/i18n/I18nProvider";
import {
  GlassContextMenu,
  GlassMenu,
  GlassMenuHeading,
  GlassMenuItem,
  GlassMenuPopup,
  GlassMenuSeparator,
  GlassMenuTrigger,
} from "@/components/liquid-glass/glass-menu";

export default function Demo() {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const [autoEnhance, setAutoEnhance] = useState(true);
  const [showGrid, setShowGrid] = useState(false);
  const [lastAction, setLastAction] = useState<string | null>(null);

  return (
    <div className="grid h-full place-items-center px-6 py-8">
      <GlassContextMenu className="relative flex aspect-4/3 w-full max-w-lg flex-col items-center justify-between overflow-hidden rounded-3xl bg-linear-to-br from-[#ff9a76] via-[#f6c667] to-[#6a82fb] p-6 dark:from-[#3d1d33] dark:via-[#2c254f] dark:to-[#133b5c]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -left-10 size-48 rounded-full bg-[#ff5e7e]/75 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -bottom-10 size-52 rounded-full bg-[#45d9e8]/70 blur-2xl"
        />

        <div className="relative z-10 flex w-full items-center justify-between">
          <span className="rounded-full bg-black/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
            {zh ? "右键画布打开上下文菜单" : "Right-click canvas for context menu"}
          </span>

          <GlassMenu>
            <GlassMenuTrigger aria-label={zh ? "打开菜单" : "Open menu"} className="px-3.5">
              <Ellipsis className="size-4" />
              <span>{zh ? "操作" : "Actions"}</span>
            </GlassMenuTrigger>
            <GlassMenuPopup align="end" className="w-56">
              <GlassMenuHeading>{zh ? "文件" : "Document"}</GlassMenuHeading>
              <GlassMenuItem
                icon={<Copy />}
                detail={zh ? "复制一份到当前文件夹" : "Create a copy here"}
                onSelect={() => setLastAction(zh ? "已复制" : "Duplicated")}
              >
                {zh ? "复制" : "Duplicate"}
              </GlassMenuItem>
              <GlassMenuItem
                icon={<Share2 />}
                detail="AirDrop, Mail"
                onSelect={() => setLastAction(zh ? "已分享" : "Shared")}
              >
                {zh ? "分享" : "Share"}
              </GlassMenuItem>
              <GlassMenuSeparator />
              <GlassMenuHeading>{zh ? "视图" : "View"}</GlassMenuHeading>
              <GlassMenuItem
                icon={<Sparkles />}
                checked={autoEnhance}
                closeOnSelect={false}
                onSelect={() => setAutoEnhance((v) => !v)}
              >
                {zh ? "自动增强" : "Auto Enhance"}
              </GlassMenuItem>
              <GlassMenuItem
                icon={<FolderPlus />}
                checked={showGrid}
                closeOnSelect={false}
                onSelect={() => setShowGrid((v) => !v)}
              >
                {zh ? "显示网格" : "Show Grid"}
              </GlassMenuItem>
              <GlassMenuSeparator />
              <GlassMenuItem
                icon={<Trash2 />}
                destructive
                onSelect={() => setLastAction(zh ? "已移至废纸篓" : "Moved to Trash")}
              >
                {zh ? "删除" : "Delete"}
              </GlassMenuItem>
            </GlassMenuPopup>
          </GlassMenu>
        </div>

        <div className="relative z-10 text-center text-white">
          <p className="text-lg font-semibold drop-shadow-xs">
            {zh ? "液态玻璃菜单" : "Liquid Glass Menu"}
          </p>
          <p className="mt-1 text-xs text-white/85">
            {lastAction
              ? `${zh ? "最近操作: " : "Last action: "}${lastAction}`
              : zh
                ? "点击右上角按钮，或在彩色区域内右键点击"
                : "Click Actions above or right-click anywhere on this surface"}
          </p>
        </div>

        <div className="h-4" />

        <GlassMenuPopup className="w-52">
          <GlassMenuHeading>{zh ? "快捷操作" : "Quick Actions"}</GlassMenuHeading>
          <GlassMenuItem
            icon={<Copy />}
            onSelect={() => setLastAction(zh ? "已拷贝颜色" : "Copied Color")}
          >
            {zh ? "拷贝颜色" : "Copy Color"}
          </GlassMenuItem>
          <GlassMenuItem
            icon={<Sparkles />}
            checked={autoEnhance}
            closeOnSelect={false}
            onSelect={() => setAutoEnhance((v) => !v)}
          >
            {zh ? "自动增强" : "Auto Enhance"}
          </GlassMenuItem>
          <GlassMenuSeparator />
          <GlassMenuItem
            icon={<Trash2 />}
            destructive
            onSelect={() => setLastAction(zh ? "已重置画布" : "Canvas Reset")}
          >
            {zh ? "重置" : "Reset"}
          </GlassMenuItem>
        </GlassMenuPopup>
      </GlassContextMenu>
    </div>
  );
}
