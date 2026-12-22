"use client";

import { useState } from "react";
import { FileText, Layers, MessageCircle, PenTool } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { PullToRefresh } from "@/components/ui/pull-to-refresh";

const SPRING = { type: "spring", stiffness: 320, damping: 28, mass: 0.9 } as const;

const events = [
  { name: "Leo", en: "added a cover photo", zh: "添加了封面照片", icon: Layers },
  { name: "Eli", en: "revised the headline", zh: "修订了标题", icon: PenTool },
  { name: "Jia", en: "shared the agenda", zh: "分享了议程", icon: FileText },
  { name: "Nora", en: "left a comment", zh: "发表了评论", icon: MessageCircle },
  { name: "Leo", en: "updated the map", zh: "更新了地图", icon: PenTool },
  { name: "Jia", en: "published a draft", zh: "发布了草稿", icon: FileText },
];

export default function PullRefreshBlock({ isZh = false }: { isZh?: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const [version, setVersion] = useState(3);
  return (
    <motion.section
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : SPRING}
      className="mx-auto w-full max-w-sm rounded-3xl border border-border/70 bg-background p-4 text-foreground shadow-xs"
    >
      <header className="flex items-center justify-between gap-2">
        <h3 className="font-semibold tracking-tight">{isZh ? "工作区动态" : "Workspace activity"}</h3>
        <span className="font-mono text-xs text-muted-foreground tabular-nums" role="status">
          {isZh ? "更新" : "Refresh"} · {version - 3}
        </span>
      </header>
      <PullToRefresh
        lang={isZh ? "zh" : "en"}
        onRefresh={async () => {
          await new Promise<void>((resolve) => window.setTimeout(resolve, 800));
          setVersion((prev) => prev + 1);
        }}
      >
        <ul className="mt-2 divide-y divide-border/60">
          {[0, 1, 2, 3].map((row) => {
            const event = events[(version - row) % events.length];
            const Icon = event.icon;
            return (
              <motion.li
                key={version - row}
                initial={reduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={reduced ? { duration: 0 } : { ...SPRING, delay: row * 0.04 }}
                className="flex items-center gap-2.5 py-3.5 text-sm"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                  <Icon aria-hidden className="size-4" />
                </span>
                <span className="min-w-0 truncate">
                  <b className="font-medium">{event.name}</b> {isZh ? event.zh : event.en}
                </span>
                <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                  {row ? row * 5 + (isZh ? " 分钟前" : "m ago") : isZh ? "刚刚" : "Now"}
                </span>
              </motion.li>
            );
          })}
        </ul>
      </PullToRefresh>
    </motion.section>
  );
}
