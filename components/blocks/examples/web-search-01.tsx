"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { GripVertical, RotateCcw } from "lucide-react";
import {
  WebSearch,
  WebSearchAnswer,
  WebSearchCitation,
  type WebSearchLabels,
  type WebSource,
  type WebSearchStatus,
} from "@/components/ui/web-search";

const COPY = {
  en: {
    query: "spring animations react",
    replay: "Replay",
    sources: {
      motion: {
        title: "Spring animations: physics based motion for React",
        snippet: "Springs simulate real physics, so motion keeps its velocity when it is interrupted and settles naturally."
      },
      mdn: {
        title: "prefers-reduced-motion - CSS media feature",
        snippet: "Detects if a user has enabled a setting on their device to minimize the amount of non-essential motion."
      },
      react: {
        title: "useEffect: synchronizing with external systems",
        snippet: "useEffect is a React Hook that lets you synchronize a component with an external system."
      },
      webdev: {
        title: "Animations and performance on the web",
        snippet: "Animating transform and opacity keeps work on the compositor, so frames stay smooth."
      },
      github: {
        title: "one-ui: animated React components"
      },
      vercel: {
        title: "Building interfaces that feel fast"
      }
    },
    answer: [
      "Use a spring for anything the user can interrupt, since it keeps its velocity instead of restarting",
      ". Stick to transform and opacity so the work stays on the compositor",
      ", and turn the motion off when the user asks for less",
      ". Start the animation from an effect, not during render",
      "."
    ]
  },
  zh: {
    query: "React 弹簧动画",
    replay: "重播",
    sources: {
      motion: {
        title: "弹簧动画：基于物理的 React 动效",
        snippet: "弹簧模拟真实物理，动画被打断时会保留速度，并自然地停下来。"
      },
      mdn: {
        title: "prefers-reduced-motion：CSS 媒体特性",
        snippet: "检测用户是否在设备上开启了减少非必要动效的设置。"
      },
      react: {
        title: "useEffect：与外部系统同步",
        snippet: "useEffect 是一个 React Hook，用于让组件与外部系统保持同步。"
      },
      webdev: {
        title: "Web 上的动画与性能",
        snippet: "只对 transform 和 opacity 做动画，工作会留在合成线程，帧率更平稳。"
      },
      github: {
        title: "one-ui：带动画的 React 组件"
      },
      vercel: {
        title: "打造让人觉得快的界面"
      }
    },
    answer: [
      "用户可能打断的动画都用弹簧，因为它会保留速度，而不是从头开始",
      "。只对 transform 和 opacity 做动画，让工作留在合成线程",
      "，并在用户希望减少动效时关闭动画",
      "。从 effect 中启动动画，不要在渲染期间启动",
      "。"
    ]
  }
};

const ZH_LABELS: WebSearchLabels = {
  searching: "正在联网搜索",
  searchingQuery: (query) => `正在搜索“${query}”`,
  searched: (count) => `已搜索 ${count} 个网站`,
  showLess: "收起",
  showMore: (count) => `再显示 ${count} 个来源`,
  moreSources: () => "个更多来源",
};

const favicon = (domain: string) =>
  `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;

const LINKS = [
  { id: "motion", url: "https://motion.dev/docs/react-transitions" },
  {
    id: "mdn",
    url: "https://developer.mozilla.org/docs/Web/CSS/@media/prefers-reduced-motion",
  },
  { id: "react", url: "https://react.dev/reference/react/useEffect" },
  { id: "webdev", url: "https://web.dev/articles/animations-and-performance" },
  { id: "github", url: "https://github.com/zhihui-hu/one-ui" },
  { id: "vercel", url: "https://vercel.com/blog" },
] as const;

const FAVICONS = LINKS.map(({ url }) => favicon(new URL(url).hostname));

// the answer cites these, in order, after each of its parts
const CITED = ["motion", "webdev", "mdn", "react"];

// a slow network shouldn't hold the demo back for long
const PRELOAD_TIMEOUT = 3000;

const preload = (urls: string[]) =>
  Promise.race([
    Promise.all(
      urls.map(
        (src) =>
          new Promise<void>((resolve) => {
            const image = new Image();
            image.onload = image.onerror = () => resolve();
            image.src = src;
          }),
      ),
    ),
    new Promise<void>((resolve) => setTimeout(resolve, PRELOAD_TIMEOUT)),
  ]);

const ARRIVALS = [600, 1000, 1300, 1800, 2200, 2500];
const FINISH = 2900;

export default function WebSearchPage({ isZh = false }: { isZh?: boolean }) {
  const t = isZh ? COPY.zh : COPY.en;
  const sources: WebSource[] = LINKS.map(({ id, url }, i) => ({
    id,
    url,
    favicon: FAVICONS[i],
    ...t.sources[id],
  }));
  const cite = (id: string) =>
    sources.find((source) => source.id === id) ?? sources[0];
  const previewRef = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);
  const [count, setCount] = useState(0);
  const [status, setStatus] = useState<WebSearchStatus>("searching");
  const [ready, setReady] = useState(false);

  // the favicons load before the search starts, so each one lands with its icon instead of popping in late
  useEffect(() => {
    let active = true;
    preload(FAVICONS).then(() => active && setReady(true));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const timers = [
      ...ARRIVALS.map((at, i) => window.setTimeout(() => setCount(i + 1), at)),
      window.setTimeout(() => setStatus("done"), FINISH),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, [run, ready]);

  const replay = () => {
    setCount(0);
    setStatus("searching");
    setRun((n) => n + 1);
  };

  return (
    <div
      ref={previewRef}
      className="relative flex h-full flex-col items-center justify-center p-6 pb-20"
    >
      <div className="flex w-[560px] max-w-full flex-col gap-5">
        <WebSearch
          key={run}
          status={status}
          query={t.query}
          sources={sources.slice(0, count)}
          labels={isZh ? ZH_LABELS : undefined}
          linked={false}
        />

        <WebSearchAnswer key={`answer-${run}`} play={status === "done"}>
          {t.answer.flatMap((part, i) =>
            CITED[i]
              ? [
                  `${part} `,
                  <WebSearchCitation
                    key={CITED[i]}
                    linked={false}
                    source={cite(CITED[i])}
                  />,
                ]
              : [part],
          )}
        </WebSearchAnswer>
      </div>
      <motion.div
        drag
        dragConstraints={previewRef}
        dragMomentum={false}
        dragElastic={0}
        whileDrag={{ scale: 1.03 }}
        className="absolute inset-x-0 bottom-4 mx-auto flex w-fit items-center gap-1 rounded-[calc(var(--radius-xl)+4px)] border border-black/[0.06] bg-muted p-1 shadow-xl backdrop-blur dark:border-transparent dark:border-apple"
      >
        <span
          className="cursor-grab pr-0.5 pl-1 text-foreground/30 transition-colors hover:text-foreground/60 active:cursor-grabbing"
          aria-hidden
        >
          <GripVertical className="h-5 w-5" />
        </span>
        <button
          type="button"
          onClick={replay}
          className="flex h-8 cursor-pointer items-center gap-1.5 rounded-xl bg-background px-3.5 text-xs font-medium text-foreground shadow-sm outline-none transition-transform active:scale-95 focus-visible:ring-2 focus-visible:ring-foreground/30"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t.replay}
        </button>
      </motion.div>
    </div>
  );
}
