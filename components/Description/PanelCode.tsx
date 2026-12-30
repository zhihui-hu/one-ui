"use client";

import dynamic from "next/dynamic";
import { useIsMobile } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";

const CodeBlock = dynamic(() => import("@/components/ui/code-block"), {
  ssr: false,
  loading: () => (
    <pre
      aria-busy="true"
      className="min-h-24 w-full flex-1 overflow-auto font-mono text-[13px] leading-6 text-muted-foreground"
    >
      <code />
    </pre>
  ),
});

type PanelCodeProps = {
  code: string;
  language?: string;
  showLineNumbers?: boolean;
  className?: string;
};

// shared code surface for the panel + drawer
export default function PanelCode({
  code,
  language = "tsx",
  showLineNumbers = false,
  className,
}: PanelCodeProps) {
  const isMobile = useIsMobile();

  return (
    <div
      className={cn(
        "flex overflow-hidden",
        !isMobile && "rounded-xl bg-muted p-3",
        className,
        isMobile && "rounded-2xl p-0",
      )}
    >
      <CodeBlock
        code={code}
        language={language}
        showFrame={isMobile}
        showLineNumbers={showLineNumbers}
        className="min-h-0 w-full flex-1"
      />
    </div>
  );
}
