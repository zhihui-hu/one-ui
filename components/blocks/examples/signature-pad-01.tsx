"use client";

import { motion, useReducedMotion } from "motion/react";
import { SignaturePad } from "@/components/ui/signature-pad";

const SPRING = { type: "spring", stiffness: 320, damping: 28, mass: 0.9 } as const;

function exportSignature(png: Blob) {
  const url = URL.createObjectURL(png);
  const link = document.createElement("a");
  link.href = url;
  link.download = "signature.png";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function SignaturePadBlock({ isZh = false }: { isZh?: boolean }) {
  const reduced = useReducedMotion() ?? false;
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : SPRING}
      className="mx-auto w-full max-w-[420px] rounded-3xl border border-border/70 bg-background p-4 shadow-xs"
    >
      <SignaturePad
        onSave={exportSignature}
        labels={
          isZh
            ? {
                canvas: "手写签名区域",
                placeholder: "在此手写签名",
                color: "墨色",
                clear: "清空",
                undo: "撤销",
                save: "导出 PNG",
                saving: "导出中",
                saved: "已生成 PNG",
                error: "导出失败，请重试。",
              }
            : { save: "Export PNG", saving: "Exporting", saved: "PNG ready" }
        }
      />
    </motion.div>
  );
}
