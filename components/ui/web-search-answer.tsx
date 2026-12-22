"use client";

import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const STREAM_SPEED = 80;
// past this many waiting characters, each tick writes more so a live stream never falls behind
const CATCH_UP = 120;
const SENTENCE_PAUSE = 180;
const CLAUSE_PAUSE = 70;

// fixed jitter, so the pace feels uneven but every replay types the same way
const jitter = (n: number) =>
  ((Math.imul(n + 1, 2654435761) >>> 0) % 1000) / 1000;

type Parent = ReactElement<{ children?: ReactNode }>;

// plain tags like p, li, and strong are typed into; components like citations land whole
const isTag = (node: ReactNode): node is Parent =>
  isValidElement(node) && typeof node.type === "string";

const plain = (node: ReactNode): string => {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (isTag(node))
    return Children.toArray(node.props.children).map(plain).join("");
  return isValidElement(node) ? "\u0000" : "";
};

// cjk has no spaces between words, so a single character stands in for the word
const GLUE_BEFORE =
  /^([\s\S]*?)((?:[\u3000-\u9fff\uff00-\uffef]|[^\s\u3000-\u9fff\uff00-\uffef]+)\s*)$/;
const GLUE_AFTER =
  /^((?:[\u3000-\u9fff\uff00-\uffef]|[^\s\u3000-\u9fff\uff00-\uffef]+)?)([\s\S]*)$/;

// a citation is wrapped with the word before it and the punctuation after it, so it never wraps onto a line alone
const glue = (nodes: ReactNode): ReactNode[] => {
  const list = Children.toArray(nodes);
  const out: ReactNode[] = [];
  list.forEach((node, i) => {
    if (isTag(node)) {
      out.push(cloneElement(node, undefined, glue(node.props.children)));
      return;
    }
    if (!isValidElement(node)) {
      out.push(node);
      return;
    }
    const prev = out.pop();
    const before = typeof prev === "string" ? GLUE_BEFORE.exec(prev) : null;
    out.push(before ? before[1] : prev);
    const next = list[i + 1];
    const after = typeof next === "string" ? GLUE_AFTER.exec(next) : null;
    if (after) list[i + 1] = after[2];
    out.push(
      <span key={`glue-${i}`} className="whitespace-nowrap">
        {before?.[2]}
        {node}
        {after?.[1]}
      </span>,
    );
  });
  return out;
};

export type WebSearchAnswerProps = ComponentProps<"div"> & {
  play?: boolean;
  speed?: number;
  onComplete?: () => void;
};

export function WebSearchAnswer({
  play = true,
  speed = STREAM_SPEED,
  onComplete,
  className,
  children,
  ...props
}: WebSearchAnswerProps) {
  const reduced = !!useReducedMotion();
  const content = useMemo(() => glue(children), [children]);
  const text = useMemo(() => content.map(plain).join(""), [content]);
  const [count, setCount] = useState(0);
  const written = reduced
    ? play
      ? text.length
      : 0
    : Math.min(count, text.length);
  const writing = play && written < text.length;

  useEffect(() => {
    if (!play || reduced || count >= text.length) return;
    const step = Math.max(
      1 + Math.floor(jitter(count) * 3),
      Math.ceil((text.length - count) / CATCH_UP),
    );
    let next = Math.min(text.length, count + step);
    if (next < text.length && /[\uDC00-\uDFFF]/.test(text[next])) next++;
    const last = text[next - 1];
    const delay =
      (1000 / (speed > 0 ? speed : STREAM_SPEED)) * step * (0.4 + jitter(count + 7) * 1.2) +
      (/[.!?。！？]/.test(last)
        ? SENTENCE_PAUSE
        : /[,;:，；：、]/.test(last)
          ? CLAUSE_PAUSE
          : 0);
    const id = window.setTimeout(() => setCount(next), delay);
    return () => window.clearTimeout(id);
  }, [play, reduced, count, text, speed]);

  const done = play && text.length > 0 && !writing;
  const completed = useRef(false);
  useEffect(() => {
    if (done && !completed.current) onComplete?.();
    completed.current = done;
  }, [done, onComplete]);

  // walks the content and cuts it off after the written characters, leaving the caret at the cut
  let left = written;
  let caret = writing;
  const write = (node: ReactNode): ReactNode => {
    if (left <= 0) return null;
    if (isTag(node)) {
      return cloneElement(
        node,
        undefined,
        Children.toArray(node.props.children).map(write),
      );
    }
    const isText = typeof node === "string" || typeof node === "number";
    const part = isText ? String(node).slice(0, left) : node;
    left -= isText ? (part as string).length : 1;
    if (left > 0 || !caret) return part;
    caret = false;
    return [part, <Caret key="caret" reduced={reduced} />];
  };

  return (
    <div
      data-slot="web-search-answer"
      data-writing={writing || undefined}
      aria-busy={writing}
      className={cn(
        "font-runde text-[15px] font-medium leading-7 text-black/80 dark:text-white/80",
        "[&_li]:pl-1 [&_li+li]:mt-1.5 [&_li::marker]:text-[#868593] [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:font-semibold [&_strong]:text-black [&_ul]:list-disc [&_ul]:pl-5 [&>*+*]:mt-3 dark:[&_strong]:text-white",
        className,
      )}
      {...props}
    >
      {written === 0 && writing ? (
        <Caret reduced={reduced} />
      ) : (
        content.map(write)
      )}
    </div>
  );
}

function Caret({ reduced }: { reduced: boolean }) {
  return (
    <motion.span
      aria-hidden
      className="ml-0.5 inline-block size-[0.55em] rounded-full bg-current align-[-0.02em]"
      animate={reduced ? undefined : { opacity: [1, 0.4, 1] }}
      transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}
