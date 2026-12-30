"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  Clock,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  RefreshCw,
  Shield,
  TriangleAlert,
} from "lucide-react";
import { CopyField } from "@/components/ui/copy-field";
import { GlassTabs, type GlassTabOption } from "@/components/ui/glass-tab-bar";
import { playSound } from "@/lib/sounds";
import { useClipboard } from "@/lib/use-clipboard";
import { cn } from "@/lib/utils";

type EnvMode = "production" | "development";

type ApiKeyRecord = {
  id: string;
  env: EnvMode;
  name: { en: string; zh: string };
  prefix: string;
  secret: string;
  scopes: string[];
  lastUsed: { en: string; zh: string };
  status: "active" | "rotated";
};

const INITIAL_KEYS: ApiKeyRecord[] = [
  {
    id: "prod-primary",
    env: "production",
    name: { en: "Primary Production Key", zh: "生产主密钥" },
    prefix: "sk_live_9f2a",
    secret: "sk_live_9f2a_48d1e0c7b59a7248",
    scopes: ["read:blocks", "write:deployments"],
    lastUsed: { en: "Used 4m ago", zh: "4 分钟前使用" },
    status: "active",
  },
  {
    id: "prod-readonly",
    env: "production",
    name: { en: "Read-only Analytics Key", zh: "只读分析密钥" },
    prefix: "sk_live_3c18",
    secret: "sk_live_3c18_91b4f2a6d03e1190",
    scopes: ["read:blocks", "read:metrics"],
    lastUsed: { en: "Used 2h ago", zh: "2 小时前使用" },
    status: "active",
  },
  {
    id: "dev-local",
    env: "development",
    name: { en: "Local Preview Token", zh: "本地开发令牌" },
    prefix: "sk_test_7e04",
    secret: "sk_test_7e04_55a2c8d1f9048821",
    scopes: ["read:blocks", "write:preview"],
    lastUsed: { en: "Used 12m ago", zh: "12 分钟前使用" },
    status: "active",
  },
  {
    id: "dev-ci",
    env: "development",
    name: { en: "CI Pipeline Token", zh: "CI 流水线令牌" },
    prefix: "sk_test_1a92",
    secret: "sk_test_1a92_b7d3e6f8c2104476",
    scopes: ["read:blocks", "write:deployments"],
    lastUsed: { en: "Used yesterday", zh: "昨天使用" },
    status: "active",
  },
];

const ROTATED_SUFFIXES = ["88b1e4c9a3f2", "2d7f90a4c1e6", "6b3e19d5f8a0", "9c4a72e1b5d8"];

function maskSecret(secret: string, prefix: string) {
  return `${prefix}_••••••••${secret.slice(-4)}`;
}

function ApiKeyRow({
  record,
  isZh,
  onRotate,
}: {
  record: ApiKeyRecord;
  isZh: boolean;
  onRotate: (id: string) => void;
}) {
  const reduced = useReducedMotion() ?? false;
  const [revealed, setRevealed] = React.useState(false);
  const [confirming, setConfirming] = React.useState(false);
  const { copied, copy } = useClipboard();

  React.useEffect(() => {
    if (!revealed) return;
    const timer = window.setTimeout(() => setRevealed(false), 6000);
    return () => window.clearTimeout(timer);
  }, [revealed]);

  const lang = isZh ? "zh" : "en";

  return (
    <div className="rounded-2xl border border-black/[0.07] bg-foreground/[0.02] p-3.5 transition-colors dark:border-white/[0.09] dark:bg-white/[0.03]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            aria-hidden
            className={cn(
              "size-2 rounded-full",
              record.status === "rotated" ? "bg-amber-500" : "bg-emerald-500",
            )}
          />
          <h4 className="text-xs font-semibold text-foreground">
            {record.name[lang]}
          </h4>
          {record.status === "rotated" && (
            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300">
              {isZh ? "刚轮换" : "Rotated"}
            </span>
          )}
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
          <Clock aria-hidden className="size-3" />
          {record.lastUsed[lang]}
        </span>
      </div>

      <div className="mt-2.5 flex items-center gap-1.5 rounded-xl border border-border/80 bg-background py-1 pl-3 pr-1">
        <code
          dir="ltr"
          className={cn(
            "min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-xs no-scrollbar transition-colors",
            revealed ? "text-foreground" : "text-muted-foreground",
            copied && "text-emerald-600 dark:text-emerald-400",
          )}
        >
          {revealed ? record.secret : maskSecret(record.secret, record.prefix)}
        </code>

        <button
          type="button"
          aria-pressed={revealed}
          aria-label={
            revealed
              ? isZh
                ? "隐藏密钥"
                : "Hide key"
              : isZh
                ? "显示密钥"
                : "Reveal key"
          }
          title={
            revealed
              ? isZh
                ? "隐藏密钥"
                : "Hide key"
              : isZh
                ? "显示密钥"
                : "Reveal key"
          }
          onClick={() => {
            playSound("softTap", { volume: 0.4 });
            setRevealed((prev) => !prev);
          }}
          className={cn(
            "grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
            revealed && "bg-primary/10 text-primary",
          )}
        >
          {revealed ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
        </button>

        <button
          type="button"
          aria-label={copied ? (isZh ? "已复制" : "Copied") : isZh ? "复制密钥" : "Copy key"}
          title={copied ? (isZh ? "已复制" : "Copied") : isZh ? "复制密钥" : "Copy key"}
          onClick={() => {
            playSound("copy", { volume: 0.45 });
            void copy(record.secret);
          }}
          className={cn(
            "grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg transition-colors",
            copied
              ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
        </button>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          {record.scopes.map((scope) => (
            <span
              key={scope}
              className="rounded-md border border-foreground/10 bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
            >
              {scope}
            </span>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            playSound("softTap", { volume: 0.35 });
            setConfirming((prev) => !prev);
          }}
          className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
        >
          <RefreshCw className="size-3" />
          {isZh ? "轮换密钥" : "Rotate"}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {confirming && (
          <motion.div
            initial={reduced ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduced ? undefined : { opacity: 0, height: 0 }}
            transition={reduced ? { duration: 0 } : { duration: 0.18 }}
            className="overflow-hidden"
          >
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px]">
              <span className="inline-flex items-center gap-1.5 text-amber-800 dark:text-amber-200">
                <TriangleAlert aria-hidden className="size-3.5 shrink-0" />
                {isZh
                  ? "旧密钥将在 24 小时后失效，确认轮换？"
                  : "Old key expires in 24h. Confirm rotation?"}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="cursor-pointer rounded-full px-2.5 py-1 font-medium text-foreground/75 hover:bg-foreground/[0.08]"
                >
                  {isZh ? "取消" : "Cancel"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSound("success", { volume: 0.5 });
                    onRotate(record.id);
                    setConfirming(false);
                    setRevealed(true);
                  }}
                  className="cursor-pointer rounded-full bg-foreground px-2.5 py-1 font-medium text-background transition-transform active:scale-95"
                >
                  {isZh ? "确认轮换" : "Rotate now"}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function KeyReveal({ isZh = false }: { isZh?: boolean }) {
  const [env, setEnv] = React.useState<EnvMode>("production");
  const [keys, setKeys] = React.useState<ApiKeyRecord[]>(INITIAL_KEYS);
  const rotationCounter = React.useRef(0);

  const envOptions: GlassTabOption<EnvMode>[] = [
    { value: "production", label: isZh ? "生产环境" : "Production" },
    { value: "development", label: isZh ? "开发环境" : "Development" },
  ];

  const visibleKeys = keys.filter((key) => key.env === env);
  const endpoint =
    env === "production"
      ? "https://api.oneui.dev/v2"
      : "https://sandbox.api.oneui.dev/v2";

  function handleRotate(id: string) {
    const suffix =
      ROTATED_SUFFIXES[rotationCounter.current % ROTATED_SUFFIXES.length];
    rotationCounter.current += 1;
    setKeys((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              secret: `${item.prefix}_${suffix}`,
              status: "rotated",
              lastUsed: { en: "Rotated just now", zh: "刚刚轮换" },
            }
          : item,
      ),
    );
  }

  return (
    <section
      aria-label={isZh ? "API 密钥保险库" : "API key vault"}
      className="@container mx-auto w-full max-w-lg space-y-4 rounded-[28px] border border-border bg-background p-5 text-foreground shadow-sm"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary">
            <KeyRound aria-hidden className="size-4" />
          </span>
          <div>
            <h3 className="text-sm font-semibold tracking-tight">
              {isZh ? "API 密钥保险库" : "API Key Vault"}
            </h3>
            <p className="text-[11px] text-muted-foreground">
              {isZh ? "按环境隔离权限并支持无感轮换" : "Scoped credentials with zero-downtime rotation"}
            </p>
          </div>
        </div>

        <GlassTabs
          aria-label={isZh ? "运行环境" : "Environment"}
          options={envOptions}
          value={env}
          onValueChange={(next) => {
            playSound("softTap", { volume: 0.4 });
            setEnv(next);
          }}
          size="sm"
        />
      </header>

      <div className="space-y-2.5">
        {visibleKeys.map((record) => (
          <ApiKeyRow
            key={record.id}
            record={record}
            isZh={isZh}
            onRotate={handleRotate}
          />
        ))}
      </div>

      <div className="space-y-1.5 border-t border-border/70 pt-3.5">
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1 font-medium">
            <Shield aria-hidden className="size-3" />
            {isZh ? "当前环境接口地址" : "Environment base URL"}
          </span>
          <span className="font-mono uppercase">{env}</span>
        </div>
        <CopyField lang={isZh ? "zh" : "en"} value={endpoint} />
      </div>
    </section>
  );
}
