"use client";

import {
  Component,
  startTransition,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import { AutoScalePreview } from "@/components/catalog/DemoPlayer";
import { baseComponentSources } from "@/lib/base-components";
import { hasShowcase } from "@/lib/showcase";
import { isAgentSlug } from "@/lib/agent-components";
import PreviewFallback from "@/components/gallery/PreviewFallback";
import { cn } from "@/lib/utils";

const loading = () => (
  <div className="flex size-full min-h-24 items-center justify-center">
    <span className="size-5 animate-pulse rounded-full bg-foreground/10" />
  </div>
);

const DynamicBaseComponentDemo = dynamic(
  () => import("@/components/demos/base").then((mod) => mod.BaseComponentDemo),
  { ssr: false, loading },
);
const DynamicShowcase = dynamic(() => import("@/components/demos/Showcase"), {
  ssr: false,
  loading,
});
const DynamicAgentDemo = dynamic(
  () => import("@/components/demos/agent").then((mod) => mod.AgentDemo),
  { ssr: false, loading },
);

const BASE_DEMO_SLUGS = new Set(
  baseComponentSources.map((item) => item.href.replace(/^\/components\//, "")),
);

const CUSTOM_DEMOS: Record<string, ComponentType> = {
  aistatus: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/aistatus/demo"), { ssr: false, loading }),
  animatedcounter: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/animatedcounter/demo"), { ssr: false, loading }),
  appinfo: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/appinfo/demo"), { ssr: false, loading }),
  codeblock: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/codeblock/demo"), { ssr: false, loading }),
  "command-search": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/command-search/demo"), { ssr: false, loading }),
  contextmeter: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/contextmeter/demo"), { ssr: false, loading }),
  deletebutton: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/deletebutton/demo"), { ssr: false, loading }),
  durationpicker: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/durationpicker/demo"), { ssr: false, loading }),
  emojireaction: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/emojireaction/demo"), { ssr: false, loading }),
  familydrawer: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/familydrawer/demo"), { ssr: false, loading }),
  "glass-action-button": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/glass-action-button/demo"), { ssr: false, loading }),
  "glass-card": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/glass-card/demo"), { ssr: false, loading }),
  "glass-slide-to-confirm": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/glass-slide-to-confirm/demo"), { ssr: false, loading }),
  "glass-slider": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/glass-slider/demo"), { ssr: false, loading }),
  "glass-sweep": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/glass-sweep/demo"), { ssr: false, loading }),
  "glass-tab-bar": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/glass-tab-bar/demo"), { ssr: false, loading }),
  gooeynav: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/gooeynav/demo"), { ssr: false, loading }),
  gridreveal: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/gridreveal/demo"), { ssr: false, loading }),
  modelpicker: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/modelpicker/demo"), { ssr: false, loading }),
  notificationbell: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/notificationbell/demo"), { ssr: false, loading }),
  otpinput: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/otpinput/demo"), { ssr: false, loading }),
  "page-control": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/page-control/demo"), { ssr: false, loading }),
  passwordinput: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/passwordinput/demo"), { ssr: false, loading }),
  railtoc: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/railtoc/demo"), { ssr: false, loading }),
  scrollprogressindicator: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/scrollprogressindicator/demo"), { ssr: false, loading }),
  stepper: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/stepper/demo"), { ssr: false, loading }),
  stepplayer: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/stepplayer/demo"), { ssr: false, loading }),
  streamingresponse: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/streamingresponse/demo"), { ssr: false, loading }),
  "swipe-actions": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/swipe-actions/demo"), { ssr: false, loading }),
  themeselector: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/themeselector/demo"), { ssr: false, loading }),
  toast: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/toast/demo"), { ssr: false, loading }),
  updatenotice: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/updatenotice/demo"), { ssr: false, loading }),
  "wheel-picker": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/wheel-picker/demo"), { ssr: false, loading }),
  "color-picker": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/color-picker/demo"), { ssr: false, loading }),
  "direction-aware-tabs": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/direction-aware-tabs/demo"), { ssr: false, loading }),
  dock: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/dock/demo"), { ssr: false, loading }),
  "file-icons": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/file-icons/demo"), { ssr: false, loading }),
  "glass-toolbar": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/glass-toolbar/demo"), { ssr: false, loading }),
  "progressive-blur": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/progressive-blur/demo"), { ssr: false, loading }),
  "fluted-glass": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/fluted-glass/demo"), { ssr: false, loading }),
};

class PreviewBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return <PreviewFallback />;
    return this.props.children;
  }
}

// compact standalone widgets that measure themselves (e.g. useMeasure clip-path) or fit at 1:1
const INTRINSIC_DEMOS = new Set([
  "durationpicker",
  "deletebutton",
  "emojireaction",
  "otpinput",
  "stepper",
  "themeselector",
  "glass-tab-bar",
  "glass-action-button",
]);

function DemoCanvas({ slug, compact }: { slug: string; compact: boolean }) {
  const CustomDemo = CUSTOM_DEMOS[slug];
  if (CustomDemo) {
    if (compact) {
      if (INTRINSIC_DEMOS.has(slug)) {
        return (
          <AutoScalePreview padding={14}>
            <CustomDemo />
          </AutoScalePreview>
        );
      }
      return (
        <AutoScalePreview padding={12}>
          <div className="relative h-[340px] w-[440px] overflow-hidden">
            <CustomDemo />
          </div>
        </AutoScalePreview>
      );
    }
    return (
      <div className="relative size-full overflow-hidden">
        <CustomDemo />
      </div>
    );
  }

  if (hasShowcase(slug)) {
    return <DynamicShowcase slug={slug} compact={compact} />;
  }

  if (isAgentSlug(slug)) {
    return <DynamicAgentDemo slug={slug} compact={compact} />;
  }

  if (BASE_DEMO_SLUGS.has(slug)) {
    if (compact) {
      return (
        <AutoScalePreview padding={18}>
          <div className="flex w-[340px] items-center justify-center p-2">
            <DynamicBaseComponentDemo slug={slug} />
          </div>
        </AutoScalePreview>
      );
    }
    return (
      <div className="flex size-full min-h-[360px] items-center justify-center p-6">
        <DynamicBaseComponentDemo slug={slug} />
      </div>
    );
  }

  return <PreviewFallback />;
}

type VisibilityHandler = (isIntersecting: boolean) => void;

const visibilityHandlers = new WeakMap<Element, VisibilityHandler>();
let sharedObserver: IntersectionObserver | null = null;

function getSharedObserver() {
  if (sharedObserver || typeof IntersectionObserver === "undefined") {
    return sharedObserver;
  }
  sharedObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        visibilityHandlers.get(entry.target)?.(entry.isIntersecting);
      }
    },
    { rootMargin: "120px 0px" },
  );
  return sharedObserver;
}

// mount at most 2 compact previews per animation frame so route entry stays responsive
const mountQueue: Array<() => void> = [];
let mountRaf = 0;

function flushMountQueue() {
  mountRaf = 0;
  let budget = 2;
  while (budget > 0 && mountQueue.length > 0) {
    const task = mountQueue.shift();
    if (task) {
      task();
      budget--;
    }
  }
  if (mountQueue.length > 0) {
    mountRaf = requestAnimationFrame(flushMountQueue);
  }
}

function enqueueMount(task: () => void) {
  mountQueue.push(task);
  if (!mountRaf) mountRaf = requestAnimationFrame(flushMountQueue);
  return () => {
    const index = mountQueue.indexOf(task);
    if (index !== -1) mountQueue.splice(index, 1);
  };
}

export default function LiveComponentPreview({
  slug,
  compact = false,
  className,
}: {
  slug: string;
  compact?: boolean;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(!compact);

  useEffect(() => {
    if (!compact) return;
    const node = hostRef.current;
    const observer = getSharedObserver();
    if (!node || !observer) {
      setVisible(true);
      return;
    }
    let cancelPending: (() => void) | null = null;
    visibilityHandlers.set(node, (isIntersecting) => {
      if (isIntersecting) {
        cancelPending?.();
        cancelPending = enqueueMount(() => {
          cancelPending = null;
          startTransition(() => setVisible(true));
        });
      } else {
        cancelPending?.();
        cancelPending = null;
        startTransition(() => setVisible(false));
      }
    });
    observer.observe(node);
    return () => {
      cancelPending?.();
      visibilityHandlers.delete(node);
      observer.unobserve(node);
    };
  }, [compact]);

  return (
    <div
      ref={hostRef}
      className={cn("relative size-full overflow-hidden", className)}
    >
      {visible ? (
        <PreviewBoundary>
          <DemoCanvas slug={slug} compact={compact} />
        </PreviewBoundary>
      ) : (
        <div className="flex size-full items-center justify-center">
          <span className="size-6 rounded-full bg-foreground/[0.06]" />
        </div>
      )}
    </div>
  );
}
