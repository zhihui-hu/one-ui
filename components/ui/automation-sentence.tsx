"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { Check, Clock3, Copy, Filter, Hash, RotateCcw, Sparkles, X, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import {
  alternatives, asRule, initialState, names, partsText, reducer, suggest, vocabulary,
  type Action, type AutomationRule, type AutomationSuggestions, type Kind, type Lang, type Option,
} from "@/lib/automation-rule";
import { useClipboard } from "@/lib/use-clipboard";

export type { AutomationRule, AutomationSuggestions } from "@/lib/automation-rule";

const hues: Record<Kind, string> = {
  trigger: "#3782fa",
  filter: "#f18d23",
  action: "#a168e9",
  channel: "#8792a5",
  schedule: "#22aa68",
};
const glyphs = { trigger: Zap, filter: Filter, action: Sparkles, channel: Hash, schedule: Clock3 };

function Mark({ option }: { option: Option }) {
  const Icon = glyphs[option.kind];
  if (!option.tool) return <Icon aria-hidden className="size-3.5" color={hues[option.kind]} />;
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-3.5 shrink-0">
      {option.tool === "google" && (
        <>
          <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3.01h3.88c2.27-2.09 3.58-5.16 3.58-8.82Z" />
          <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3.01c-1.07.72-2.45 1.14-4.06 1.14a7.2 7.2 0 0 1-6.75-4.97H1.24v3.09A12 12 0 0 0 12 24Z" />
          <path fill="#FBBC05" d="M5.25 14.25a7.22 7.22 0 0 1 0-4.5V6.66H1.24a12 12 0 0 0 0 10.68Z" />
          <path fill="#EA4335" d="M12 4.78c1.76 0 3.34.61 4.58 1.79l3.44-3.44A11.54 11.54 0 0 0 12 0 12 12 0 0 0 1.24 6.66l4.01 3.09A7.2 7.2 0 0 1 12 4.78Z" />
        </>
      )}
      {option.tool === "slack" && ["#36C5F0", "#2EB67D", "#ECB22E", "#E01E5A"].map((fill, index) => (
        <g key={fill} fill={fill} transform={`rotate(${90 * index} 12 12)`}>
          <rect x="0.6" y="6.6" width="10.8" height="4.8" rx="2.4" />
          <path d="M11.4 5.4H9a2.4 2.4 0 1 1 2.4-2.4Z" />
        </g>
      ))}
      {option.tool === "stripe" && (
        <>
          <rect width="24" height="24" rx="5" fill="#635bff" />
          <path fill="white" d="M16.8 5.6a13 13 0 0 0-4.3-.8c-3.6 0-5.8 1.9-5.8 4.7 0 4.6 6.4 3.9 6.4 5.8 0 .7-.6 1-1.7 1a10.8 10.8 0 0 1-4.5-1.4v3.8a11 11 0 0 0 4.6 1c3.7 0 6-1.8 6-4.8 0-4.9-6.5-4.1-6.5-5.9 0-.6.5-.9 1.6-.9 1.4 0 3.1.5 4.2 1.1Z" />
        </>
      )}
      {option.tool === "linear" && (
        <path fill="#6466ee" d="M2 6.8A11.3 11.3 0 0 1 17.2 22ZM1.3 8.5l14.2 14.2-2.9.5L.8 11.4Zm-.4 5.4 9.2 9.2A11.3 11.3 0 0 1 .9 13.9Z" />
      )}
      {option.tool === "notion" && (
        <>
          <path d="M2 3.5 17 2l5 3v16l-15 1-5-4Z" fill="white" stroke="#171717" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="m2 3.5 5 3 15-1.5M7 6.5V22M10 19V9l8 9V8" fill="none" stroke="#171717" strokeWidth="2" />
        </>
      )}
    </svg>
  );
}

export type AutomationSentenceProps = Omit<ComponentProps<"div">, "children" | "lang" | "defaultValue" | "onCancel" | "autoPlay"> & {
  lang?: Lang;
  autoPlay?: boolean;
  value?: AutomationRule;
  defaultValue?: AutomationRule;
  onValueChange?: (rule: AutomationRule) => void;
  suggestions?: AutomationSuggestions;
  onApply?: (prompt: string, rule: AutomationRule) => void;
  onCancel?: () => void;
  onEnabledChange?: (enabled: boolean, rule: AutomationRule) => void;
};

type Step = { wait: number; a: Action | "on" | "off" };
const typeOut = (text: string, first = 70): Step[] =>
  [...text].map((ch, i) => ({ wait: i === 0 ? first : 50 + ((i * 37) % 30), a: { t: "type", ch } }));

const SCRIPT: Step[] = [
  ...typeOut("When a r", 600),
  { wait: 900, a: { t: "accept" } },
  ...typeOut("mentioning mel", 350),
  { wait: 600, a: { t: "accept" } },
  ...typeOut(", sum", 300),
  { wait: 600, a: { t: "accept" } },
  ...typeOut("and post to #sh", 300),
  { wait: 600, a: { t: "accept" } },
  ...typeOut("every", 300),
  { wait: 650, a: { t: "type", ch: " " } },
  ...typeOut("wee", 120),
  { wait: 600, a: { t: "accept" } },
  { wait: 250, a: { t: "type", ch: "." } },
  { wait: 1100, a: "on" },
  { wait: 2600, a: "off" },
  { wait: 0, a: { t: "reset" } },
  { wait: 700, a: { t: "closeMenu" } },
];

const ZH_SCRIPT: Step[] = [
  ...typeOut("当收到一条 G", 600),
  { wait: 900, a: { t: "accept" } },
  ...typeOut("提到融", 400),
  { wait: 800, a: { t: "accept" } },
  ...typeOut("时，总", 350),
  { wait: 800, a: { t: "accept" } },
  ...typeOut("并发布到 #sh", 350),
  { wait: 700, a: { t: "accept" } },
  ...typeOut("，每", 350),
  ...typeOut("个工", 850),
  { wait: 650, a: { t: "accept" } },
  ...typeOut("执行。", 250),
  ...SCRIPT.slice(-4),
];

const styles = `
  [data-slot="automation-sentence"] .as-token {
    background: color-mix(in oklab, var(--as-hue) 14%, var(--background, white));
    box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--as-hue) 20%, transparent);
  }
  [data-slot="automation-sentence"] .as-token:is(:hover, [aria-expanded="true"]) {
    background: color-mix(in oklab, var(--as-hue) 22%, var(--background, white));
    box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--as-hue) 36%, transparent);
  }
  @media (prefers-reduced-motion: no-preference) {
    [data-slot="automation-sentence"] .as-token {
      transition: background-color 120ms, box-shadow 120ms, scale 120ms;
      animation: one-as-pop 200ms cubic-bezier(.23,1,.32,1) both;
    }
    [data-slot="automation-sentence"] .as-token::after {
      content: ""; position: absolute; inset: 0; pointer-events: none; opacity: 0;
      background: linear-gradient(100deg, transparent 30%, color-mix(in oklab, var(--as-hue) 34%, transparent) 50%, transparent 70%);
      animation: one-as-sheen 520ms ease-out 80ms;
    }
    [data-slot="automation-sentence"] .as-label { animation: one-as-roll 220ms cubic-bezier(.23,1,.32,1) both; }
    [data-slot="automation-sentence"] .as-caret { animation: one-as-blink 1s step-end infinite; }
    [data-slot="automation-sentence"] .as-fade { animation: one-as-fade 200ms ease-out; }
  }
  @keyframes one-as-pop { from { opacity: 0; transform: scale(.94); } }
  @keyframes one-as-sheen { from { translate: -100% 0; opacity: 1; } to { translate: 100% 0; opacity: 1; } }
  @keyframes one-as-roll { from { opacity: 0; translate: 0 5px; } }
  @keyframes one-as-fade { from { opacity: 0; } }
  @keyframes one-as-blink { 50% { opacity: 0; } }
`;

const row = "relative flex h-8 w-full cursor-pointer items-center gap-2 rounded-lg px-2 text-left text-[13px] outline-none";

function Highlight({ index }: { index: number }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 h-8 rounded-lg bg-muted motion-safe:transition-transform motion-safe:duration-200"
      style={{ transform: `translateY(${index * 100}%)` }}
    />
  );
}

export function AutomationSentence({
  lang = "en",
  autoPlay = false,
  value,
  defaultValue,
  suggestions,
  onValueChange,
  onApply,
  onEnabledChange,
  onCancel,
  className,
  onPointerDownCapture,
  onKeyDownCapture,
  ...props
}: AutomationSentenceProps) {
  const zh = lang === "zh";
  const id = useId();
  const catalog = useMemo(() => vocabulary(lang, suggestions), [lang, suggestions]);
  const [local, setLocal] = useState(() => initialState(defaultValue, catalog, zh));
  const external = useMemo(() => value && initialState(value, catalog, zh), [value, catalog, zh]);
  const state = external ? { ...local, parts: external.parts, value: external.value, nextKey: external.nextKey } : local;
  const [takenOver, setTakenOver] = useState(false);
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [focused, setFocused] = useState(false);
  const { copied, copy } = useClipboard();
  const [copyTarget, setCopyTarget] = useState<{ text: string; manual: boolean } | null>(null);
  const [atEnd, setAtEnd] = useState(true);
  const [composing, setComposing] = useState(false);
  const line = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const chips = useRef(new Map<number, HTMLButtonElement>());
  const inserting = !!onApply;
  const auto = autoPlay && !takenOver && !value && !defaultValue && !inserting && !suggestions;
  const text = (partsText(state.parts) + state.value).trim();
  const rule = asRule(state);
  const ready = !!rule.trigger && rule.actions.length > 0;
  const menuKey = state.menu?.key;
  const token = state.parts.find((part) => part.type === "token" && part.key === menuKey);
  const menuToken = token?.type === "token" ? token : null;
  const choices = menuToken ? alternatives(catalog, menuToken.option) : [];
  const suggestion = !state.dismissed && !menuToken && atEnd && !composing && (focused || auto)
    ? suggest(catalog, partsText(state.parts), state.value)
    : null;
  const active = suggestion?.options[state.active] ? state.active : 0;
  const ghost = suggestion?.options[active]?.label.slice(suggestion.typed.length);
  const showList = !!suggestion && suggestion.options.length > 1;

  function dispatch(action: Action) {
    const next = reducer(catalog, state, action);
    setLocal(next);
    if (next.caret && next.caret !== state.caret) setAtEnd(next.caret.pos === next.value.length);
    if (next.parts !== state.parts || next.value !== state.value) {
      setCopyTarget(null);
      const updated = asRule(next);
      if (enabled !== null) {
        setEnabled(null);
        if (enabled) onEnabledChange?.(false, updated);
      }
      onValueChange?.(updated);
    }
  }

  function toggle(next: boolean) {
    setEnabled(next);
    onEnabledChange?.(next, rule);
  }

  const copyDone = copied && copyTarget?.text === text && !copyTarget.manual;

  async function copySentence() {
    const ok = await copy(text);
    setCopyTarget({ text, manual: !ok });
  }

  useEffect(() => {
    if (!auto || !line.current) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const script = zh ? ZH_SCRIPT : SCRIPT;
    let timer = 0;
    let index = 0;
    let visible = false;
    function run() {
      window.clearTimeout(timer);
      if (!visible || media.matches || document.hidden) return;
      const step = script[index % script.length];
      timer = window.setTimeout(() => {
        const action = step.a;
        if (action === "on") setEnabled(true);
        else if (action === "off") setEnabled(null);
        else setLocal((previous) => reducer(catalog, previous, action));
        index++;
        run();
      }, step.wait);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    observer.observe(line.current);
    media.addEventListener("change", run);
    document.addEventListener("visibilitychange", run);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      media.removeEventListener("change", run);
      document.removeEventListener("visibilitychange", run);
    };
  }, [auto, zh, catalog]);

  useLayoutEffect(() => {
    const el = inputRef.current;
    if (state.caret && el && document.activeElement === el) {
      el.setSelectionRange(state.caret.pos, state.caret.pos);
    }
  }, [state.caret]);

  useLayoutEffect(() => {
    if (menuKey === undefined) return;
    const chip = chips.current.get(menuKey);
    const menu = menuRef.current;
    const host = line.current;
    if (!chip || !menu || !host) return;
    const position = () => {
      menu.style.left = Math.max(0, Math.min(chip.offsetLeft, host.clientWidth - menu.offsetWidth)) + "px";
      const top = chip.offsetTop + chip.offsetHeight + 6;
      menu.style.top = top + "px";
      if (inserting) host.style.marginBottom = Math.max(0, top + menu.offsetHeight - host.offsetHeight + 6) + "px";
    };
    position();
    menu.focus({ preventScroll: true });
    const observer = new ResizeObserver(position);
    observer.observe(host);
    const close = (event: PointerEvent) => {
      if (event.target instanceof Node && !menu.contains(event.target) && !chip.contains(event.target)) {
        setLocal((old) => ({ ...old, menu: null }));
      }
    };
    document.addEventListener("pointerdown", close);
    return () => {
      observer.disconnect();
      host.style.marginBottom = "";
      document.removeEventListener("pointerdown", close);
    };
  }, [menuKey, inserting]);

  function accept(index = active) {
    dispatch({ t: "accept", index });
    inputRef.current?.focus();
  }

  function pick(index: number) {
    if (!menuToken) return;
    const option = choices[index];
    const key = menuToken.key;
    dispatch(option ? { t: "replace", key, option } : { t: "remove", key });
    inputRef.current?.focus();
  }

  function handleMenuKey(event: KeyboardEvent<HTMLDivElement>) {
    if (!state.menu) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      dispatch({ t: "menuMove", dir: event.key === "ArrowDown" ? 1 : -1 });
    } else if (event.key === "Enter" || event.key === " ") {
      pick(state.menu.active);
    } else if (event.key === "Escape" || event.key === "Tab") {
      const chip = chips.current.get(state.menu.key);
      dispatch({ t: "closeMenu" });
      chip?.focus();
    } else return;
    event.preventDefault();
    event.stopPropagation();
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || composing) return;
    const el = event.currentTarget;
    const key = event.key;
    if (showList && (key === "ArrowDown" || key === "ArrowUp")) {
      dispatch({ t: "move", dir: key === "ArrowDown" ? 1 : -1 });
    } else if (suggestion && ((key === "Tab" && !event.shiftKey) || key === "ArrowRight" || (key === "Enter" && (showList || inserting)))) {
      accept();
    } else if (key === "Escape" && suggestion) {
      dispatch({ t: "dismiss" });
    } else if (key === "Backspace" && el.selectionStart === 0 && el.selectionEnd === 0 && state.parts.length) {
      dispatch({ t: "backspace" });
    } else if (key === "Enter") {
      if (onApply && text) onApply(text, rule);
      else if (ready && !enabled) toggle(true);
    } else return;
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <div
      {...props}
      lang={lang}
      data-slot="automation-sentence"
      className={cn("w-full max-w-[460px] text-foreground", autoPlay && "min-h-[340px] pt-6", className)}
      onPointerDownCapture={(event) => {
        if (auto) {
          setTakenOver(true);
          if (suggestion) inputRef.current?.focus({ preventScroll: true });
        }
        onPointerDownCapture?.(event);
      }}
      onKeyDownCapture={(event) => {
        if (auto) setTakenOver(true);
        onKeyDownCapture?.(event);
      }}
    >
      <style>{styles}</style>
      <div className="rounded-2xl border border-border bg-background shadow-sm dark:bg-neutral-900">
        <div className="flex min-h-9 items-center gap-1 px-3.5 pt-2 text-xs font-medium text-muted-foreground">
          <span className="mr-auto">{zh ? "新建自动化" : "New automation"}</span>
          {text && !auto && !inserting && (
            <Button
              type="button"
              size="icon-xs"
              variant="ghost"
              aria-label={copyDone ? (zh ? "已复制" : "Copied") : (zh ? "复制指令" : "Copy sentence")}
              onClick={copySentence}
            >
              {copyDone ? <Check aria-hidden /> : <Copy aria-hidden />}
            </Button>
          )}
          {text && !auto && (
            <Button
              type="button"
              size="icon-xs"
              variant="ghost"
              aria-label={zh ? "清空指令" : "Clear sentence"}
              onClick={() => {
                dispatch({ t: "reset" });
                inputRef.current?.focus();
              }}
            >
              <RotateCcw aria-hidden />
            </Button>
          )}
          {onCancel && (
            <Button type="button" size="icon-xs" variant="ghost" aria-label={zh ? "关闭" : "Close"} onClick={onCancel}>
              <X aria-hidden />
            </Button>
          )}
        </div>

        <div
          ref={line}
          className="relative min-h-16 cursor-text px-3.5 pt-1.5 pb-2 text-sm leading-8 wrap-anywhere"
          onPointerDown={(event) => {
            if (!(event.target instanceof Element) || event.target.closest("button,input,[role=menu]")) return;
            event.preventDefault();
            const el = inputRef.current;
            el?.focus();
            el?.setSelectionRange(el.value.length, el.value.length);
            setAtEnd(true);
          }}
        >
          {state.parts.map((part, i) => {
            if (part.type === "text") {
              return <span key={`text-${i}`} className="whitespace-pre-wrap">{part.text}</span>;
            }
            const { option, key } = part;
            const open = menuKey === key;
            return (
              <button
                key={key}
                ref={(el) => {
                  if (el) chips.current.set(key, el);
                  else chips.current.delete(key);
                }}
                type="button"
                aria-haspopup="menu"
                aria-expanded={open}
                aria-controls={open ? id + "-menu" : undefined}
                aria-label={`${names[lang][option.kind]} · ${option.label} · ${zh ? "更换或移除" : "Change or remove"}`}
                data-kind={option.kind}
                className="as-token relative mx-0.5 my-[3px] inline-flex min-h-[26px] max-w-[calc(100%-0.25rem)] cursor-pointer items-center gap-1.5 overflow-hidden rounded-lg py-1 pr-2 pl-1.5 text-left align-top text-[13.5px] leading-[18px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.98]"
                style={{ "--as-hue": hues[option.kind] } as CSSProperties}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => dispatch({ t: "openMenu", key })}
              >
                <Mark option={option} />
                <span key={option.id} className="as-label min-w-0 wrap-anywhere">{option.label}</span>
              </button>
            );
          })}
          <span className="relative inline-block h-8 min-w-[2px] max-w-full align-top">
            <span aria-hidden className="invisible block overflow-hidden pr-px whitespace-pre">
              {state.value}
            </span>
            <input
              ref={inputRef}
              value={state.value}
              onChange={(event) => {
                const el = event.currentTarget;
                const end = el.selectionStart === el.value.length;
                dispatch({ t: "input", value: el.value, atEnd: end && !composing });
                setAtEnd(end);
              }}
              onCompositionStart={() => setComposing(true)}
              onCompositionEnd={() => setComposing(false)}
              onKeyDown={handleKey}
              onSelect={(event) => {
                const el = event.currentTarget;
                setAtEnd(el.selectionStart === el.value.length && el.selectionEnd === el.value.length);
              }}
              onFocus={() => {
                setFocused(true);
                if (auto) setTakenOver(true);
              }}
              onBlur={() => setFocused(false)}
              aria-label={zh ? "自动化指令" : "Automation sentence"}
              role="combobox"
              aria-expanded={showList}
              aria-controls={showList ? id + "-list" : undefined}
              aria-activedescendant={showList ? id + "-option-" + active : undefined}
              aria-autocomplete="both"
              autoComplete="off"
              spellCheck={false}
              className="absolute inset-0 h-8 w-full min-w-0 border-0 bg-transparent p-0 text-sm leading-8 outline-none"
            />
            {auto && !focused && <span aria-hidden className="as-caret absolute top-2 right-0 h-4 w-[1.5px] rounded-full bg-foreground" />}
          </span>
          {ghost && (
            <span aria-hidden className="pointer-events-none -ml-px whitespace-pre-wrap text-muted-foreground/65">{ghost}</span>
          )}
          {!text && (
            <span aria-hidden className="pointer-events-none absolute inset-x-3.5 top-1.5 text-muted-foreground">
              {zh ? "当某件事发生时，执行某个动作…" : "When something happens, do something…"}
            </span>
          )}

          {state.menu && menuToken && (
            <div
              id={id + "-menu"}
              ref={menuRef}
              role="menu"
              tabIndex={-1}
              aria-label={names[lang][menuToken.option.kind]}
              aria-activedescendant={id + "-choice-" + state.menu.active}
              onKeyDown={handleMenuKey}
              className="as-fade absolute z-20 w-60 max-w-full cursor-default rounded-xl border border-border bg-popover p-1 leading-normal text-popover-foreground shadow-lg outline-none"
            >
              <div className="px-2 py-1 text-xs font-medium text-muted-foreground">
                {names[lang][menuToken.option.kind]}
              </div>
              <div className="relative">
                <Highlight index={state.menu.active} />
                {choices.map((option, index) => (
                  <button
                    id={id + "-choice-" + index}
                    key={option.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={option.id === menuToken.option.id}
                    tabIndex={-1}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => dispatch({ t: "menuHover", index })}
                    onClick={() => pick(index)}
                    className={row}
                  >
                    <Mark option={option} />
                    <span className="min-w-0 flex-1 truncate">{option.label}</span>
                    {option.id === menuToken.option.id && <Check aria-hidden className="size-3.5" />}
                  </button>
                ))}
                <button
                  id={id + "-choice-" + choices.length}
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => dispatch({ t: "menuHover", index: choices.length })}
                  onClick={() => pick(choices.length)}
                  className={cn(row, "border-t border-border text-muted-foreground")}
                >
                  <X aria-hidden className="size-3.5" />
                  {zh ? "移除" : "Remove"}
                </button>
              </div>
            </div>
          )}
        </div>

        {copyTarget?.manual && copyTarget.text === text && (
          <textarea
            readOnly
            autoFocus
            value={text}
            aria-label={zh ? "请手动复制指令" : "Copy the sentence manually"}
            onFocus={(event) => event.currentTarget.select()}
            className="mx-3 mb-2 w-[calc(100%-1.5rem)] rounded-lg bg-muted p-2 text-sm"
          />
        )}

        {showList && suggestion && (
          <div id={id + "-list"} role="listbox" aria-label={zh ? "补全建议" : "Suggestions"} className="as-fade mx-2 mb-2 border-t border-border pt-1">
            <div className="relative">
              <Highlight index={active} />
              {suggestion.options.map((option, index) => (
                <button
                  key={option.id + option.label}
                  id={id + "-option-" + index}
                  type="button"
                  role="option"
                  aria-selected={active === index}
                  tabIndex={-1}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => { if (!auto) dispatch({ t: "setActive", index }); }}
                  onClick={() => accept(index)}
                  className={row}
                >
                  <Mark option={option} />
                  <span className="min-w-0 truncate font-medium">
                    {option.label.slice(0, suggestion.typed.length)}
                    <span className="text-muted-foreground">{option.label.slice(suggestion.typed.length)}</span>
                  </span>
                  <span className="ml-auto truncate text-xs text-muted-foreground">{option.hint}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex min-h-[52px] items-center justify-end gap-2 border-t border-border px-3.5 py-2.5">
          {suggestion && (
            <button
              type="button"
              tabIndex={-1}
              className="mr-auto cursor-pointer text-left text-xs text-muted-foreground hover:text-foreground"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => accept()}
            >
              {zh ? "按 Tab 补全" : "Tab to complete"}
            </button>
          )}
          {onApply ? (
            <Button type="button" size="sm" disabled={!text} onMouseDown={(event) => event.preventDefault()} onClick={() => onApply(text, rule)}>
              {zh ? "填入指令" : "Insert prompt"}
            </Button>
          ) : enabled === null || !ready ? (
            <Button className="as-fade" type="button" size="sm" disabled={!ready} onMouseDown={(event) => event.preventDefault()} onClick={() => toggle(true)}>
              {zh ? "启用" : "Turn on"}
            </Button>
          ) : (
            <span className="as-fade flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <span aria-hidden className={cn("size-1.5 rounded-full", enabled ? "bg-emerald-500" : "bg-muted-foreground/40")} />
              {enabled ? (zh ? "已开启" : "On") : (zh ? "已关闭" : "Off")}
              <Switch size="sm" checked={enabled} onCheckedChange={toggle} aria-label={zh ? "启用自动化" : "Automation on"} />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default AutomationSentence;
