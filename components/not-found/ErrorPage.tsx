"use client";

import { useState, type ReactElement } from "react";
import { Squircle } from "@squircle-js/react";
import { motion, useMotionValue, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import DodgingDigits, { type DigitPointer } from "./DodgingDigits";
import Rise from "./Rise";

const SPRING = { type: "spring", stiffness: 300, damping: 22 } as const;

export function ErrorAction({
  primary,
  children,
}: {
  primary?: boolean;
  children: ReactElement;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      whileHover={reduceMotion ? undefined : { scale: 1.04 }}
      whileTap={reduceMotion ? undefined : { scale: 0.97 }}
      transition={SPRING}
      className="rounded-2xl has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2"
    >
      <Squircle
        asChild
        cornerRadius={16}
        cornerSmoothing={1}
        className={cn(
          "flex h-12 cursor-pointer items-center justify-center px-6 font-runde text-sm font-semibold outline-none transition-colors duration-150 ease-out disabled:cursor-wait disabled:opacity-65 motion-reduce:transition-none",
          primary
            ? "bg-primary text-primary-foreground hover:bg-primary-hover"
            : "bg-neutral-900 text-white hover:bg-neutral-800",
        )}
      >
        {children}
      </Squircle>
    </motion.div>
  );
}

export type ErrorPageOptions = {
  isZh?: boolean;
  homeHref?: string;
  embedded?: boolean;
};

export type RetryPageOptions = ErrorPageOptions & {
  retryAction?: () => void;
};

type StatusMessage = { headline: string; body: string; action: string };
type StatusCopy = { code: string; en: StatusMessage; zh: StatusMessage };

export function createLinkPage({ code, en, zh }: StatusCopy, href: string) {
  return function LinkPage({
    isZh = false,
    actionHref = href,
    ...options
  }: ErrorPageOptions & { actionHref?: string }) {
    const { action, ...message } = isZh ? zh : en;
    return (
      <ErrorPage
        {...options}
        {...message}
        code={code}
        isZh={isZh}
        primary={<a href={actionHref}>{action}</a>}
      />
    );
  };
}

export function createRetryPage({ code, en, zh }: StatusCopy) {
  return function RetryPage({
    isZh = false,
    retryAction = () => window.location.reload(),
    ...options
  }: RetryPageOptions) {
    const { action, ...message } = isZh ? zh : en;
    return (
      <ErrorPage
        {...options}
        {...message}
        code={code}
        isZh={isZh}
        primary={<button type="button" onClick={retryAction}>{action}</button>}
      />
    );
  };
}

type ErrorPageProps = ErrorPageOptions & {
  code: string;
  headline: string;
  body: string;
  primary: ReactElement;
  secondary?: ReactElement;
};

export default function ErrorPage({
  code,
  headline,
  body,
  primary,
  secondary,
  isZh = false,
  homeHref = "/",
  embedded = false,
}: ErrorPageProps) {
  const [outlined, setOutlined] = useState(false);
  const pointer = useMotionValue<DigitPointer>(null);
  const reduceMotion = useReducedMotion();
  const Heading = embedded ? "h2" : "h1";
  const toggleOutline = () => setOutlined((value) => !value);

  return (
    <section
      data-slot="error-page"
      lang={isZh ? "zh-CN" : "en"}
      className={cn("@container relative w-full", !embedded && "p-1.5 md:p-2.5")}
      onPointerMove={(event) => {
        if (reduceMotion || event.pointerType === "touch") return;
        pointer.set({ x: event.clientX, y: event.clientY });
      }}
      onPointerLeave={() => pointer.set(null)}
      onPointerCancel={() => pointer.set(null)}
      onWheel={() => pointer.set(null)}
      onClick={(event) => {
        if (embedded || (event.target as Element).closest("a, button")) return;
        toggleOutline();
      }}
    >
      <div
        className={cn(
          "relative flex w-full items-center justify-center overflow-hidden border border-black/[0.04] bg-[#F5F5F7] dark:border-transparent dark:border-apple dark:bg-[#121212]",
          embedded
            ? "rounded-[28px] @lg:rounded-[45px]"
            : "min-h-[min(100svh_-_0.75rem,60rem)] rounded-[45px] md:min-h-[min(100svh_-_1.25rem,60rem)]",
        )}
      >
        <div className="pointer-events-none absolute inset-0 hidden bg-[radial-gradient(120%_75%_at_50%_-5%,rgba(255,255,255,0.07),transparent_60%)] dark:block" />

        <div
          className={cn(
            "relative flex w-full flex-col items-center justify-center text-center",
            embedded
              ? "gap-3 px-4 py-9 @lg:gap-5 @lg:px-6 @lg:py-16 @4xl:py-20"
              : "gap-4 px-6 pb-24 pt-28 sm:gap-5",
          )}
        >
          <Rise
            index={0}
            className={cn(
              "font-runde font-bold leading-[0.85] tracking-tight",
              embedded
                ? "text-[clamp(4rem,30cqw,12rem)]"
                : "text-[6.5rem] sm:text-[9rem] lg:text-[12rem]",
            )}
          >
            <button
              type="button"
              aria-label={isZh ? `切换 ${code} 数字描边` : `Toggle ${code} outline`}
              aria-pressed={outlined}
              onClick={toggleOutline}
              className="block cursor-pointer rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-ring"
            >
              <DodgingDigits
                digits={code}
                accentIndex={1}
                outlined={outlined}
                pointer={pointer}
              />
            </button>
          </Rise>

          <Rise index={1}>
            <Heading
              className={cn(
                "wrap-anywhere text-balance font-runde font-semibold text-black dark:text-white",
                embedded
                  ? "text-[clamp(1.375rem,5cqw,2.25rem)]"
                  : "text-[clamp(1.75rem,1.375rem_+_1.5vw,2.25rem)]",
                isZh ? "leading-[1.3]" : "leading-[1.2] tracking-[-0.025em]",
              )}
            >
              <span className="sr-only">{code} </span>
              {headline}
            </Heading>
          </Rise>

          <Rise index={2}>
            <p
              aria-live="polite"
              className={cn(
                "max-w-md text-balance text-black/65 dark:text-white/65",
                embedded ? "text-sm @lg:text-lg" : "text-base sm:text-lg",
                isZh ? "leading-[1.8] [line-break:strict]" : "leading-relaxed",
              )}
            >
              {body}
            </p>
          </Rise>

          <Rise
            index={3}
            className={cn(
              "flex flex-col items-center gap-3",
              embedded ? "mt-2 @md:flex-row @lg:mt-4" : "mt-4 sm:flex-row",
            )}
          >
            <ErrorAction primary>{primary}</ErrorAction>
            <ErrorAction>
              {secondary ?? <a href={homeHref}>{isZh ? "返回首页" : "Back home"}</a>}
            </ErrorAction>
          </Rise>
        </div>
      </div>
    </section>
  );
}
