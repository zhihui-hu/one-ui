"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  ChevronRight,
  Copy,
  FileCode2,
  Layers,
  Package,
  Sparkles,
} from "lucide-react";
import { LOGOS } from "@/components/logos";
import CodeBlock from "@/components/ui/code-block";
import { GlassTabs, type GlassTabOption } from "@/components/ui/glass-tab-bar";
import {
  fetchSource,
  type SourceEntry,
} from "@/components/Description/fetchSource";
import { useI18n } from "@/components/i18n/I18nProvider";
import {
  installCommand,
  PACKAGE_MANAGERS,
  type ComponentProp,
  type PackageManager,
} from "@/lib/components";
import { buildAiPrompt } from "@/components/catalog/ai-prompt";
import { playSound } from "@/lib/sounds";
import { useClipboard } from "@/lib/use-clipboard";
import { cn } from "@/lib/utils";

type SectionId = "install" | "prompt" | "usage" | "code" | "how";

function inferLanguage(path: string) {
  if (path.endsWith(".css")) return "css";
  if (path.endsWith(".json")) return "json";
  if (path.endsWith(".ts")) return "ts";
  if (path.endsWith(".js") || path.endsWith(".mjs")) return "js";
  return "tsx";
}

function shortFileLabel(path: string) {
  const name = path.slice(path.lastIndexOf("/") + 1);
  return name || path;
}

function splitPoints(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  const parts = trimmed
    .split(/(?<=[。！？.!?])\s+/)
    .flatMap((chunk) => chunk.split(/(?<=。)(?=[^\s])/))
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [trimmed];
}

function AccordionCard({
  title,
  open,
  onToggle,
  copyValue,
  headerRight,
  children,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  copyValue?: string;
  headerRight?: ReactNode;
  children: ReactNode;
}) {
  const { copied, copy } = useClipboard(1400);
  const reduceMotion = useReducedMotion();

  return (
    <div className="overflow-hidden rounded-2xl bg-background shadow-[0_1px_2px_rgba(0,0,0,0.03)] ring-1 ring-foreground/[0.05]">
      <div className="flex min-h-12 items-center justify-between gap-2 px-4 py-2.5">
        <button
          type="button"
          onClick={() => {
            playSound("softTap", { volume: 0.4 });
            onToggle();
          }}
          aria-expanded={open}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left text-[13px] font-medium text-foreground outline-none"
        >
          <ChevronRight
            className={cn(
              "size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
              open && "rotate-90",
            )}
          />
          <span className="truncate">{title}</span>
        </button>

        <div className="flex shrink-0 items-center gap-1.5">
          {headerRight}
          {copyValue && (
            <button
              type="button"
              onClick={() => {
                playSound("copy", { volume: 0.5 });
                void copy(copyValue);
              }}
              aria-label={`Copy ${title}`}
              className="grid size-7 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
            >
              {copied ? (
                <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="size-3.5" />
              )}
            </button>
          )}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="content"
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
            }
            className="overflow-hidden"
          >
            <div className="px-3 pb-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function buildHowItWorksCode({
  notes,
  usage,
  source,
  zh,
}: {
  notes: string;
  usage?: string;
  source?: SourceEntry | null;
  zh: boolean;
}) {
  const lines: string[] = [];
  lines.push(`/* ${zh ? "核心原理与交互机制" : "HOW IT WORKS"}`);
  for (const part of notes
    .split(/(?<=[。.!?；;])\s*/)
    .map((s) => s.trim())
    .filter(Boolean)) {
    lines.push(` * ${part}`);
  }
  lines.push(" */");

  const deps = source
    ? [...source.registryDependencies, ...source.dependencies]
    : [];
  if (deps.length > 0) {
    lines.push("");
    lines.push(
      `/* ${zh ? "依赖模块" : "Dependencies"}: ${deps.join(", ")} */`,
    );
  }

  if (usage) {
    const excerpt = usage.trim().split("\n").slice(0, 10);
    lines.push("");
    lines.push(...excerpt);
  } else if (source?.files?.[0]?.content) {
    const excerpt = source.files[0].content
      .split("\n")
      .filter((line) => line.trim().length > 0)
      .slice(0, 10);
    lines.push("");
    lines.push(...excerpt);
  }

  return lines.join("\n");
}

export default function CatalogCodeAccordion({
  name,
  description,
  registry,
  initialSource,
  usage,
  props: componentProps,
  inlineCode,
  inlineLanguage = "tsx",
  howItWorks,
  defaultSection = "install",
}: {
  name?: string;
  description?: string;
  registry?: string;
  initialSource?: SourceEntry | null;
  usage?: string;
  props?: readonly Pick<ComponentProp, "name" | "type" | "description">[];
  inlineCode?: string;
  inlineLanguage?: string;
  howItWorks?: string;
  defaultSection?: SectionId;
}) {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const [pm, setPm] = useState<PackageManager>("npm");
  const [openSection, setOpenSection] = useState<SectionId | null>(
    defaultSection,
  );
  const [source, setSource] = useState<SourceEntry | null>(
    initialSource ?? null,
  );
  const [failed, setFailed] = useState(false);
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);

  useEffect(() => {
    if (!registry || initialSource || failed) return;
    const controller = new AbortController();
    fetchSource(registry, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setSource(result);
          setSelectedFileIndex(0);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [registry, initialSource, failed]);

  const files = useMemo(() => {
    if (!source?.files?.length) return [];
    return source.files.filter(
      (file) => !/(?:^|\/)LICENSE(?:\.[^/]+)?$/i.test(file.path),
    );
  }, [source]);

  const activeFile = files[selectedFileIndex] ?? files[0];
  const installCmd = registry ? installCommand({ registry }, pm) : null;
  const codeValue = activeFile?.content ?? inlineCode ?? "";
  const howCode = useMemo(
    () =>
      howItWorks
        ? buildHowItWorksCode({ notes: howItWorks, usage, source, zh })
        : null,
    [howItWorks, usage, source, zh],
  );
  const howPoints = useMemo(
    () => (howItWorks ? splitPoints(howItWorks) : []),
    [howItWorks],
  );
  const dependencies = useMemo(
    () =>
      source
        ? [...source.registryDependencies, ...source.dependencies]
        : [],
    [source],
  );
  const aiPrompt = useMemo(
    () =>
      registry
        ? buildAiPrompt({
            name,
            registry,
            description,
            interaction: howItWorks,
            usage,
            dependencies,
            props: componentProps,
            lang,
          })
        : null,
    [name, registry, description, howItWorks, usage, dependencies, componentProps, lang],
  );

  const pmOptions = useMemo<readonly GlassTabOption<PackageManager>[]>(
    () =>
      PACKAGE_MANAGERS.map((manager) => {
        const Logo = LOGOS[manager];
        return {
          value: manager,
          label: manager,
          icon: <Logo className="size-3.5" />,
        };
      }),
    [],
  );

  const toggle = (id: SectionId) => {
    setOpenSection((current) => (current === id ? null : id));
  };

  return (
    <div className="no-scrollbar mx-auto flex h-full w-full max-w-5xl flex-col gap-2.5 overflow-y-auto pb-8">
      {installCmd && (
        <AccordionCard
          title={zh ? "安装" : "Install"}
          open={openSection === "install"}
          onToggle={() => toggle("install")}
          copyValue={installCmd}
          headerRight={
            openSection === "install" ? (
              <GlassTabs<PackageManager>
                aria-label={zh ? "包管理器" : "Package manager"}
                size="sm"
                options={pmOptions}
                value={pm}
                onValueChange={setPm}
                className="hidden sm:inline-flex"
              />
            ) : undefined
          }
        >
          <div className="overflow-x-auto rounded-xl bg-foreground/[0.045] px-4 py-3 font-mono text-xs text-foreground dark:bg-white/[0.06]">
            <code>{installCmd}</code>
          </div>
        </AccordionCard>
      )}

      {aiPrompt && (
        <AccordionCard
          title={zh ? "AI 提示词" : "AI Prompt"}
          open={openSection === "prompt"}
          onToggle={() => toggle("prompt")}
          copyValue={aiPrompt}
        >
          <pre className="max-h-[38vh] overflow-auto whitespace-pre-wrap rounded-xl bg-foreground/[0.045] px-4 py-3 font-mono text-xs leading-relaxed text-foreground/85 dark:bg-white/[0.06]">
            <code>{aiPrompt}</code>
          </pre>
        </AccordionCard>
      )}

      {usage && (
        <AccordionCard
          title={zh ? "用法" : "Usage"}
          open={openSection === "usage"}
          onToggle={() => toggle("usage")}
          copyValue={usage}
        >
          <div className="max-h-[42vh] overflow-auto rounded-xl bg-foreground/[0.045] p-3 dark:bg-white/[0.06]">
            <CodeBlock
              code={usage}
              language="tsx"
              showFrame={false}
              showLineNumbers
              className="w-full"
            />
          </div>
        </AccordionCard>
      )}

      {(registry || inlineCode) && (
        <AccordionCard
          title={zh ? "源码" : "Code"}
          open={openSection === "code"}
          onToggle={() => toggle("code")}
          copyValue={codeValue || undefined}
          headerRight={
            files.length > 1 ? (
              <div className="no-scrollbar flex max-w-[46vw] items-center gap-1 overflow-x-auto">
                {files.map((file, idx) => {
                  const active = idx === selectedFileIndex;
                  return (
                    <button
                      key={file.path}
                      type="button"
                      onClick={() => {
                        playSound("softTap", { volume: 0.35 });
                        setSelectedFileIndex(idx);
                        if (openSection !== "code") setOpenSection("code");
                      }}
                      className={cn(
                        "shrink-0 cursor-pointer rounded-lg px-2.5 py-1 font-mono text-[11px] font-medium transition-colors",
                        active
                          ? "bg-foreground/[0.08] text-foreground dark:bg-white/[0.12]"
                          : "text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground",
                      )}
                    >
                      {shortFileLabel(file.path)}
                    </button>
                  );
                })}
              </div>
            ) : undefined
          }
        >
          {codeValue ? (
            <div className="max-h-[56vh] overflow-auto rounded-xl bg-foreground/[0.045] p-3 dark:bg-white/[0.06]">
              <CodeBlock
                code={codeValue}
                language={
                  activeFile ? inferLanguage(activeFile.path) : inlineLanguage
                }
                showFrame={false}
                showLineNumbers
                className="w-full"
              />
            </div>
          ) : (
            <div className="flex h-24 items-center justify-center rounded-xl bg-foreground/[0.045] text-xs text-muted-foreground dark:bg-white/[0.06]">
              {failed ? (
                <button
                  type="button"
                  onClick={() => setFailed(false)}
                  className="cursor-pointer rounded-full bg-background px-3 py-1 font-medium text-foreground shadow-xs"
                >
                  {zh ? "重新加载源码" : "Retry source"}
                </button>
              ) : zh ? (
                "正在加载源码..."
              ) : (
                "Loading source..."
              )}
            </div>
          )}
        </AccordionCard>
      )}

      {howItWorks && (
        <AccordionCard
          title={zh ? "交互与原理" : "How it works"}
          open={openSection === "how"}
          onToggle={() => toggle("how")}
          copyValue={howCode ?? howItWorks}
        >
          <div className="space-y-3 rounded-xl bg-foreground/[0.045] p-4 dark:bg-white/[0.06]">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-background text-primary shadow-2xs dark:bg-white/[0.08]">
                <Sparkles className="size-3.5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1 space-y-2.5">
                <p className="text-[13px] leading-relaxed font-medium text-foreground">
                  {howPoints[0]}
                </p>
                {howPoints.length > 1 && (
                  <ol className="space-y-1.5">
                    {howPoints.slice(1).map((point, index) => (
                      <li
                        key={point}
                        className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"
                      >
                        <span className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-foreground/[0.07] font-mono text-[10px] font-medium text-foreground/70 dark:bg-white/[0.1]">
                          {index + 1}
                        </span>
                        <span className="min-w-0 flex-1">{point}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>

            {howCode && (
              <div className="max-h-[34vh] overflow-auto rounded-xl bg-background/80 p-3 dark:bg-black/25">
                <CodeBlock
                  code={howCode}
                  language="tsx"
                  showFrame={false}
                  showLineNumbers
                  className="w-full"
                />
              </div>
            )}

            {(files.length > 1 || dependencies.length > 0) && (
              <div className="grid gap-3 border-t border-foreground/[0.07] pt-3 sm:grid-cols-2 dark:border-white/[0.08]">
                {files.length > 1 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                      <Layers className="size-3" aria-hidden />
                      <span>{zh ? "文件结构" : "Files"}</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {files.map((file, idx) => (
                        <button
                          key={file.path}
                          type="button"
                          onClick={() => {
                            playSound("softTap", { volume: 0.4 });
                            setSelectedFileIndex(idx);
                            setOpenSection("code");
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-background px-2 py-1 font-mono text-[11px] text-foreground/80 shadow-2xs transition-colors hover:bg-foreground/[0.06] hover:text-foreground dark:bg-white/[0.08] dark:hover:bg-white/[0.14]"
                        >
                          <FileCode2 className="size-3 text-muted-foreground" aria-hidden />
                          {shortFileLabel(file.path)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {dependencies.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                      <Package className="size-3" aria-hidden />
                      <span>{zh ? "依赖项" : "Dependencies"}</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {dependencies.map((dep) => (
                        <span
                          key={dep}
                          className="inline-flex items-center rounded-lg bg-background px-2 py-1 font-mono text-[11px] text-foreground/75 shadow-2xs dark:bg-white/[0.08]"
                        >
                          {dep}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </AccordionCard>
      )}
    </div>
  );
}
