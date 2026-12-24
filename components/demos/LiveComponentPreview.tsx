"use client";

import {
  Component,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import { AutoScalePreview } from "@/components/catalog/DemoPlayer";
import { BaseComponentDemo, hasBaseDemo } from "@/components/demos/base";
import Showcase from "@/components/demos/Showcase";
import { hasShowcase } from "@/lib/showcase";
import { AgentDemo } from "@/components/demos/agent";
import { isAgentSlug } from "@/lib/agent-components";
import PreviewFallback from "@/components/gallery/PreviewFallback";
import { cn } from "@/lib/utils";

const loading = () => (
  <div className="flex size-full min-h-24 items-center justify-center">
    <span className="size-5 animate-pulse rounded-full bg-foreground/10" />
  </div>
);

const CUSTOM_DEMOS: Record<string, ComponentType> = {
  aistatus: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/aistatus/demo"), { ssr: false, loading }),
  animatedcounter: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/animatedcounter/demo"), { ssr: false, loading }),
  appinfo: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/appinfo/demo"), { ssr: false, loading }),
  bouncesidebar: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/bouncesidebar/demo"), { ssr: false, loading }),
  codeblock: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/codeblock/demo"), { ssr: false, loading }),
  "command-search": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/command-search/demo"), { ssr: false, loading }),
  contextmeter: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/contextmeter/demo"), { ssr: false, loading }),
  deletebutton: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/deletebutton/demo"), { ssr: false, loading }),
  durationpicker: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/durationpicker/demo"), { ssr: false, loading }),
  emojireaction: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/emojireaction/demo"), { ssr: false, loading }),
  familydrawer: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/familydrawer/demo"), { ssr: false, loading }),
  faq: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/faq/demo"), { ssr: false, loading }),
  fluidorb: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/fluidorb/demo"), { ssr: false, loading }),
  foldercomponent: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/foldercomponent/demo"), { ssr: false, loading }),
  githubactivity: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/githubactivity/demo"), { ssr: false, loading }),
  "glass-action-button": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/glass-action-button/demo"), { ssr: false, loading }),
  "glass-card": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/glass-card/demo"), { ssr: false, loading }),
  "glass-lens": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/glass-lens/demo"), { ssr: false, loading }),
  "glass-slide-to-confirm": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/glass-slide-to-confirm/demo"), { ssr: false, loading }),
  "glass-slider": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/glass-slider/demo"), { ssr: false, loading }),
  "glass-sweep": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/glass-sweep/demo"), { ssr: false, loading }),
  "glass-tab-bar": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/glass-tab-bar/demo"), { ssr: false, loading }),
  gooeynav: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/gooeynav/demo"), { ssr: false, loading }),
  gravityletters: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/gravityletters/demo"), { ssr: false, loading }),
  gridreveal: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/gridreveal/demo"), { ssr: false, loading }),
  hooksidebar: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/hooksidebar/demo"), { ssr: false, loading }),
  matrixorb: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/matrixorb/demo"), { ssr: false, loading }),
  modelpicker: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/modelpicker/demo"), { ssr: false, loading }),
  "morph-popover": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/morph-popover/demo"), { ssr: false, loading }),
  notificationbell: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/notificationbell/demo"), { ssr: false, loading }),
  otpinput: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/otpinput/demo"), { ssr: false, loading }),
  "page-control": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/page-control/demo"), { ssr: false, loading }),
  passwordinput: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/passwordinput/demo"), { ssr: false, loading }),
  promptbox: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/promptbox/demo"), { ssr: false, loading }),
  proximitysidebar: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/proximitysidebar/demo"), { ssr: false, loading }),
  railtoc: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/railtoc/demo"), { ssr: false, loading }),
  scrollprogressindicator: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/scrollprogressindicator/demo"), { ssr: false, loading }),
  stepper: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/stepper/demo"), { ssr: false, loading }),
  stepplayer: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/stepplayer/demo"), { ssr: false, loading }),
  streamingresponse: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/streamingresponse/demo"), { ssr: false, loading }),
  "swipe-actions": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/swipe-actions/demo"), { ssr: false, loading }),
  tasklist: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/tasklist/demo"), { ssr: false, loading }),
  themeselector: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/themeselector/demo"), { ssr: false, loading }),
  toast: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/toast/demo"), { ssr: false, loading }),
  updatenotice: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/updatenotice/demo"), { ssr: false, loading }),
  voicenote: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/voicenote/demo"), { ssr: false, loading }),
  websearch: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/websearch/demo"), { ssr: false, loading }),
  "wheel-picker": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/wheel-picker/demo"), { ssr: false, loading }),
  "color-picker": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/color-picker/demo"), { ssr: false, loading }),
  "direction-aware-tabs": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/direction-aware-tabs/demo"), { ssr: false, loading }),
  dock: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/dock/demo"), { ssr: false, loading }),
  "terminal-animation": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/terminal-animation/demo"), { ssr: false, loading }),
  onboarding: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/onboarding/demo"), { ssr: false, loading }),
  "file-icons": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/file-icons/demo"), { ssr: false, loading }),
  "glass-menu": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/glass-menu/demo"), { ssr: false, loading }),
  "glass-toolbar": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/glass-toolbar/demo"), { ssr: false, loading }),
  "glass-segmented": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/glass-segmented/demo"), { ssr: false, loading }),
  "glass-switch": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/glass-switch/demo"), { ssr: false, loading }),
  "progressive-blur": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/progressive-blur/demo"), { ssr: false, loading }),
  "fluted-glass": dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/fluted-glass/demo"), { ssr: false, loading }),
  lightboard: dynamic(() => import("@/app/[lang]/(docs)/components/(docs)/lightboard/demo"), { ssr: false, loading }),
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
  "fluidorb",
  "matrixorb",
  "otpinput",
  "stepper",
  "themeselector",
  "glass-tab-bar",
  "glass-action-button",
  "morph-popover",
  "foldercomponent",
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
    return <Showcase slug={slug} compact={compact} />;
  }

  if (isAgentSlug(slug)) {
    return <AgentDemo slug={slug} compact={compact} />;
  }

  if (hasBaseDemo(slug)) {
    if (compact) {
      return (
        <AutoScalePreview padding={18}>
          <div className="flex w-[340px] items-center justify-center p-2">
            <BaseComponentDemo slug={slug} />
          </div>
        </AutoScalePreview>
      );
    }
    return (
      <div className="flex size-full min-h-[360px] items-center justify-center p-6">
        <BaseComponentDemo slug={slug} />
      </div>
    );
  }

  return <PreviewFallback />;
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
    if (!compact || visible) return;
    const node = hostRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "220px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [compact, visible]);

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
