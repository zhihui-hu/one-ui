"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  CheckCircle2,
  Download,
  FileText,
  Fingerprint,
  PenTool,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SignaturePad, type SignatureStroke } from "@/components/ui/signature-pad";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

const SPRING = { type: "spring", stiffness: 320, damping: 28, mass: 0.9 } as const;

type InkOption = {
  id: "obsidian" | "cobalt" | "crimson";
  hex: string;
  label: { en: string; zh: string };
};

const INK_SWATCHES: InkOption[] = [
  { id: "obsidian", hex: "#18181B", label: { en: "Obsidian", zh: "曜石黑" } },
  { id: "cobalt", hex: "#2563EB", label: { en: "Cobalt", zh: "钴蓝" } },
  { id: "crimson", hex: "#E11D48", label: { en: "Crimson", zh: "绯红" } },
];

type StrokeStyle = "variable" | "uniform";

type Receipt = {
  url: string;
  signedAt: string;
  hash: string;
  strokesCount: number;
};

function computeHash(strokes: SignatureStroke[]) {
  let acc = 0x811c9dc5;
  for (const stroke of strokes) {
    for (const point of stroke.points) {
      const code = Math.round(point.x * 1000) ^ (Math.round(point.y * 1000) << 5);
      acc = Math.imul(acc ^ code, 0x01000193) >>> 0;
    }
  }
  const partA = acc.toString(16).padStart(8, "0");
  const partB = (Math.imul(acc ^ 0x5bd1e995, 0x27d4eb2d) >>> 0)
    .toString(16)
    .padStart(8, "0");
  return `sha256:${partA}${partB}`;
}

export default function SignaturePadBlock({ isZh = false }: { isZh?: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const [strokes, setStrokes] = React.useState<SignatureStroke[]>([]);
  const [ink, setInk] = React.useState<InkOption["id"]>("obsidian");
  const [strokeStyle, setStrokeStyle] = React.useState<StrokeStyle>("variable");
  const [receipt, setReceipt] = React.useState<Receipt | null>(null);

  React.useEffect(() => {
    return () => {
      if (receipt?.url) URL.revokeObjectURL(receipt.url);
    };
  }, [receipt]);

  const activeInk = INK_SWATCHES.find((item) => item.id === ink) ?? INK_SWATCHES[0];
  const lang = isZh ? "zh" : "en";

  async function handleSign(png: Blob) {
    if (receipt?.url) URL.revokeObjectURL(receipt.url);
    const url = URL.createObjectURL(png);
    const signedAt = new Date().toLocaleString(isZh ? "zh-CN" : "en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
    setReceipt({
      url,
      signedAt,
      hash: computeHash(strokes),
      strokesCount: strokes.length,
    });
  }

  function downloadReceipt() {
    if (!receipt) return;
    const link = document.createElement("a");
    link.href = receipt.url;
    link.download = "DOC-2026-0842-signature.png";
    link.click();
    playSound("copy", { volume: 0.45 });
  }

  function resetSigning() {
    if (receipt?.url) URL.revokeObjectURL(receipt.url);
    setReceipt(null);
    setStrokes([]);
    playSound("reset", { volume: 0.5 });
  }

  return (
    <motion.section
      aria-label={isZh ? "文档签署工作台" : "Document sign-off studio"}
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : SPRING}
      className="@container mx-auto w-full max-w-[460px] space-y-4 rounded-[28px] border border-border/80 bg-background p-5 text-foreground shadow-sm"
    >
      <header className="space-y-3 border-b border-border/70 pb-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <FileText aria-hidden className="size-4" />
            </span>
            <div>
              <h3 className="text-sm font-semibold tracking-tight">
                {isZh ? "主服务协议签署" : "Master Services Agreement"}
              </h3>
              <p className="font-mono text-[11px] text-muted-foreground">
                DOC-2026-0842 · {isZh ? "版本 v2.1" : "Rev 2.1"}
              </p>
            </div>
          </div>

          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium",
              receipt
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "bg-amber-500/15 text-amber-700 dark:text-amber-300",
            )}
          >
            {receipt ? (
              <>
                <CheckCircle2 aria-hidden className="size-3" />
                {isZh ? "已核验签署" : "Signed"}
              </>
            ) : (
              <>
                <PenTool aria-hidden className="size-3" />
                {isZh ? "待签署" : "Pending"}
              </>
            )}
          </span>
        </div>

        <dl className="grid grid-cols-2 gap-2 rounded-2xl bg-foreground/[0.03] px-3 py-2.5 text-[11px] dark:bg-white/[0.035]">
          <div>
            <dt className="text-muted-foreground">{isZh ? "签署人" : "Signer"}</dt>
            <dd className="mt-0.5 font-medium text-foreground">
              {isZh ? "陈明远 · 工程副总裁" : "Alex Chen · VP Engineering"}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">{isZh ? "生效日期" : "Effective Date"}</dt>
            <dd className="mt-0.5 font-mono font-medium text-foreground">
              2026-05-15
            </dd>
          </div>
        </dl>
      </header>

      <AnimatePresence mode="wait" initial={false}>
        {receipt ? (
          <motion.div
            key="receipt"
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -6 }}
            transition={reduced ? { duration: 0 } : { duration: 0.22 }}
            className="space-y-3.5"
          >
            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <ShieldCheck aria-hidden className="size-4" />
                {isZh ? "电子签名凭证已生成" : "Verified Signature Receipt"}
              </div>
              <div className="mt-3 flex h-28 items-center justify-center rounded-xl border border-black/[0.06] bg-white p-2 dark:border-white/[0.08] dark:bg-[#161619]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={receipt.url}
                  alt={isZh ? "已签署的手写签名预览" : "Verified handwritten signature preview"}
                  className="max-h-full max-w-full object-contain dark:hue-rotate-180 dark:invert"
                />
              </div>
              <dl className="mt-3 space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground">{isZh ? "签署时间" : "Timestamp"}</dt>
                  <dd className="font-mono text-foreground">{receipt.signedAt}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="inline-flex items-center gap-1 text-muted-foreground">
                    <Fingerprint aria-hidden className="size-3" />
                    {isZh ? "校验摘要" : "Verification Hash"}
                  </dt>
                  <dd className="font-mono text-foreground">{receipt.hash}</dd>
                </div>
              </dl>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                className="flex-1 rounded-full text-xs"
                onClick={downloadReceipt}
              >
                <Download className="size-3.5" />
                {isZh ? "下载透明 PNG" : "Download PNG"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="rounded-full text-xs"
                onClick={resetSigning}
              >
                <RotateCcw className="size-3.5" />
                {isZh ? "重新签署" : "Re-sign"}
              </Button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="pad"
            initial={reduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -6 }}
            transition={reduced ? { duration: 0 } : { duration: 0.2 }}
            className="space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                {INK_SWATCHES.map((swatch) => {
                  const selected = swatch.id === ink;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        playSound("softTap", { volume: 0.35 });
                        setInk(swatch.id);
                      }}
                      className={cn(
                        "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-medium transition-colors",
                        selected
                          ? "border-foreground/30 bg-foreground/[0.06] text-foreground"
                          : "border-transparent bg-foreground/[0.025] text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <span
                        aria-hidden
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <span>{swatch.label[lang]}</span>
                    </button>
                  );
                })}
              </div>

              <div
                role="group"
                aria-label={isZh ? "笔触粗细模式" : "Stroke weight mode"}
                className="inline-flex items-center rounded-full bg-foreground/[0.05] p-0.5 text-[11px] dark:bg-white/[0.07]"
              >
                {(
                  [
                    { id: "variable" as const, label: isZh ? "压感笔锋" : "Brush" },
                    { id: "uniform" as const, label: isZh ? "均匀细笔" : "Mono" },
                  ]
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    aria-pressed={strokeStyle === mode.id}
                    onClick={() => {
                      playSound("softTap", { volume: 0.35 });
                      setStrokeStyle(mode.id);
                    }}
                    className={cn(
                      "cursor-pointer rounded-full px-2.5 py-0.5 font-medium transition-colors",
                      strokeStyle === mode.id
                        ? "bg-background text-foreground shadow-2xs"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <SignaturePad
              value={strokes}
              onValueChange={setStrokes}
              colors={[activeInk.hex]}
              variableWidth={strokeStyle === "variable"}
              onSave={handleSign}
              labels={
                isZh
                  ? {
                      canvas: "手写签名区域",
                      placeholder: "在此处手写你的签名",
                      color: "墨色",
                      clear: "清空",
                      undo: "撤销",
                      save: "确认并签署",
                      saving: "核验中",
                      saved: "已签署",
                      error: "生成失败，请重试。",
                    }
                  : {
                      placeholder: "Sign on the dotted line",
                      save: "Sign & Verify",
                      saving: "Verifying",
                      saved: "Verified",
                    }
              }
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
