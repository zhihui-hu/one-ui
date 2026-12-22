export type Lang = "en" | "zh";
type ToolName = "google" | "stripe" | "slack" | "linear" | "notion";
export type Kind = "trigger" | "filter" | "action" | "channel" | "schedule";
export type Option = { id: string; kind: Kind; label: string; hint: string; tool?: ToolName };

const EN_OPTIONS: Option[] = [
  { id: "review", kind: "trigger", label: "a review lands in Google Reviews", hint: "Trigger", tool: "google" },
  { id: "ticket", kind: "trigger", label: "a ticket comes in on Zendesk", hint: "Trigger" },
  { id: "order", kind: "trigger", label: "an order ships on Stripe", hint: "Trigger", tool: "stripe" },
  { id: "freezer", kind: "trigger", label: "a freezer runs warm", hint: "Trigger" },
  { id: "melted", kind: "filter", label: "melted", hint: "Filter" },
  { id: "pistachio", kind: "filter", label: "pistachio", hint: "Filter" },
  { id: "late", kind: "filter", label: "late delivery", hint: "Filter" },
  { id: "sweet", kind: "filter", label: "too sweet", hint: "Filter" },
  { id: "summarize", kind: "action", label: "summarize it", hint: "Action" },
  { id: "reply", kind: "action", label: "draft a reply", hint: "Action" },
  { id: "issue", kind: "action", label: "open a Linear issue", hint: "Action", tool: "linear" },
  { id: "notion", kind: "action", label: "log it in Notion", hint: "Action", tool: "notion" },
  { id: "shop-ops", kind: "channel", label: "#shop-ops", hint: "Slack · 42 people", tool: "slack" },
  { id: "support", kind: "channel", label: "#support-team", hint: "Slack · 18 people", tool: "slack" },
  { id: "flavor-lab", kind: "channel", label: "#flavor-lab", hint: "Slack · 6 people", tool: "slack" },
  { id: "freezer-alerts", kind: "channel", label: "#freezer-alerts", hint: "Slack · 11 people", tool: "slack" },
  { id: "weekdays", kind: "schedule", label: "every weekday at 9 am", hint: "Monday to Friday" },
  { id: "daily", kind: "schedule", label: "every day at 8 am", hint: "Daily" },
  { id: "monday", kind: "schedule", label: "every Monday at 9 am", hint: "Weekly" },
  { id: "friday", kind: "schedule", label: "every Friday at 4 pm", hint: "Weekly" },
  { id: "now", kind: "schedule", label: "right away", hint: "As each one lands" },
];

export const names = {
  en: { trigger: "Trigger", filter: "Filter", action: "Action", channel: "Channel", schedule: "Schedule" },
  zh: { trigger: "触发条件", filter: "筛选条件", action: "动作", channel: "频道", schedule: "执行时间" },
};

const chinese: Record<string, [string, string?]> = {
  review: ["收到一条 Google 评价"],
  ticket: ["Zendesk 收到新工单"],
  order: ["Stripe 订单已发货"],
  freezer: ["冷柜温度升高"],
  melted: ["融化"],
  pistachio: ["开心果"],
  late: ["配送延迟"],
  sweet: ["太甜"],
  summarize: ["总结这条评价"],
  reply: ["起草回复"],
  issue: ["创建 Linear 任务"],
  notion: ["记录到 Notion"],
  weekdays: ["每个工作日上午 9 点", "周一至周五"],
  daily: ["每天上午 8 点", "每天"],
  monday: ["每周一上午 9 点", "每周"],
  friday: ["每周五下午 4 点", "每周"],
  now: ["立即执行", "收到后执行"],
};

const ZH_OPTIONS = EN_OPTIONS.map((option) => {
  if (option.kind === "channel") return { ...option, hint: option.hint.replace(" people", " 人") };
  const [label, hint] = chinese[option.id];
  return { ...option, label, hint: hint ?? names.zh[option.kind] };
});

export type AutomationRule = {
  trigger: string;
  actions: string[];
  filter?: string;
  channel?: string;
  schedule?: string;
  sentence?: { parts: Part[]; value: string };
};

export type AutomationSuggestions = Partial<Record<`${Kind}s`, string[]>>;

type Part = { type: "text"; text: string } | { type: "token"; key: number; option: Option };
type Suggestion = { start: number; typed: string; options: Option[] };

export const partsText = (parts: Part[]) => parts.map((p) => (p.type === "text" ? p.text : p.option.label)).join("");

const prefixes: Record<Kind, RegExp> = {
  trigger: /(?:\bwhen\s+|当\s*)$/i,
  filter: /(?:\bmentioning\s+|(?:提到|包含|提及)\s*)$/i,
  action: /[,，]\s*$/,
  channel: /(?:^|\s|到|至)$/,
  schedule: /(?:^|\s|[，,]|在|于)$/,
};

export function vocabulary(lang: Lang, suggestions?: AutomationSuggestions): Option[] {
  const localized = lang === "zh" ? ZH_OPTIONS : EN_OPTIONS;
  const options: Option[] = [];
  for (const kind of Object.keys(prefixes) as Kind[]) {
    const key = `${kind}s` as const;
    const custom = suggestions?.[key];
    if (custom) {
      custom.forEach((label, index) => {
        if (label.trim()) options.push({ id: `custom-${kind}-${index}`, label, kind, hint: names[lang][kind] });
      });
    } else {
      options.push(...localized.filter((option) => option.kind === kind));
      if (lang === "zh" && kind !== "channel") {
        options.push(...EN_OPTIONS.filter((option) => option.kind === kind));
      }
    }
  }
  return options;
}

export function suggest(catalog: Option[], context: string, value: string): Suggestion | null {
  const max = Math.max(0, ...catalog.map((option) => option.label.length));
  for (let start = Math.max(0, value.length - max); start < value.length; start++) {
    const typed = value.slice(start);
    if (!typed.trim() || /^\s/.test(typed)) continue;
    const before = context + value.slice(0, start);
    const lower = typed.toLowerCase();
    const options = catalog.filter(({ kind, label }) =>
      (kind !== "schedule" || typed.length >= 3 || /^[\u4e00-\u9fff]/.test(typed)) &&
      prefixes[kind].test(before) && label.toLowerCase().startsWith(lower)
    );
    if (options.length) return { start, typed, options: options.slice(0, 5) };
  }
  return null;
}

type State = {
  parts: Part[];
  value: string;
  active: number;
  dismissed: boolean;
  nextKey: number;
  menu: { key: number; active: number } | null;
  caret: { pos: number; n: number } | null;
};

export type Action =
  | { t: "input"; value: string; atEnd: boolean }
  | { t: "type"; ch: string }
  | { t: "accept"; index?: number }
  | { t: "move"; dir: 1 | -1 }
  | { t: "setActive"; index: number }
  | { t: "backspace" }
  | { t: "dismiss" }
  | { t: "openMenu"; key: number }
  | { t: "menuMove"; dir: 1 | -1 }
  | { t: "menuHover"; index: number }
  | { t: "closeMenu" }
  | { t: "replace"; key: number; option: Option }
  | { t: "remove"; key: number }
  | { t: "reset" };

const EMPTY: State = { parts: [], value: "", active: 0, dismissed: false, nextKey: 1, menu: null, caret: null };

function appendText(parts: Part[], text: string): Part[] {
  if (!text) return parts;
  const last = parts[parts.length - 1];
  if (last?.type === "text") return [...parts.slice(0, -1), { type: "text", text: last.text + text }];
  return [...parts, { type: "text", text }];
}

export function alternatives(catalog: Option[], current: Option) {
  const matches = catalog.filter((option) => option.kind === current.kind);
  const canonical = matches.find((option) => option.label === current.label);
  const english = EN_OPTIONS.includes(canonical ?? matches[0]);
  const options = matches.filter((option) => EN_OPTIONS.includes(option) === english);
  return options.some((option) => option.id === current.id) ? options : [current, ...options];
}

export function initialState(rule: AutomationRule | undefined, catalog: Option[], zh: boolean): State {
  if (!rule) return EMPTY;
  if (rule.sentence) {
    const keys = rule.sentence.parts.map((part) => part.type === "token" ? part.key : 0);
    return { ...EMPTY, ...rule.sentence, nextKey: Math.max(0, ...keys) + 1 };
  }
  const parts: Part[] = [];
  let nextKey = 1;
  function add(kind: Kind, label: string | undefined, prefix: string) {
    if (!label) return;
    if (prefix) parts.push({ type: "text", text: prefix });
    const option = catalog.find((item) => item.kind === kind && item.label === label)
      ?? { kind, label, id: `initial-${nextKey}`, hint: names[zh ? "zh" : "en"][kind] };
    parts.push({ type: "token", key: nextKey++, option });
  }
  add("trigger", rule.trigger, "");
  add("filter", rule.filter, zh ? "提到" : " mentioning ");
  rule.actions.forEach((action, index) => {
    add("action", action, !parts.length ? "" : index ? (zh ? "，再" : ", then ") : (zh ? "，" : ", "));
  });
  add("channel", rule.channel, zh ? "并发送到 " : " and post to ");
  add("schedule", rule.schedule, zh ? "，" : " ");
  return { ...EMPTY, parts, nextKey };
}

export function asRule({ parts, value }: State): AutomationRule {
  const tokens = parts.flatMap((part) => part.type === "token" ? [part.option] : []);
  const pick = (kind: Kind) => tokens.find((option) => option.kind === kind)?.label;
  return {
    trigger: pick("trigger") ?? "",
    actions: tokens.filter((option) => option.kind === "action").map((option) => option.label),
    filter: pick("filter"),
    channel: pick("channel"),
    schedule: pick("schedule"),
    sentence: { parts, value },
  };
}

function input(catalog: Option[], state: State, raw: string, atEnd: boolean): State {
  let parts = state.parts;
  let next = raw;
  const last = parts[parts.length - 1];
  const prev = parts[parts.length - 2];
  if (!state.value && /^[,.;:!?，。；：！？]/.test(next) && last?.type === "text" && last.text === " " && prev?.type === "token") {
    parts = parts.slice(0, -1);
  }
  if (!atEnd) return { ...state, parts, value: next, dismissed: false, active: 0, menu: null };
  const s = suggest(catalog, partsText(parts), next);
  const cut = s ? s.start : next.lastIndexOf(" ") + 1;
  if (cut > 0) {
    parts = appendText(parts, next.slice(0, cut));
    next = next.slice(cut);
  }
  return { ...state, parts, value: next, dismissed: false, active: 0, menu: null };
}

export function reducer(catalog: Option[], state: State, a: Action): State {
  const s = state.dismissed ? null : suggest(catalog, partsText(state.parts), state.value);
  switch (a.t) {
    case "input":
      return input(catalog, state, a.value, a.atEnd);
    case "type":
      return input(catalog, state, state.value + a.ch, true);
    case "accept": {
      if (!s) return state;
      const option = s.options[a.index ?? state.active] ?? s.options[0];
      let parts = appendText(state.parts, state.value.slice(0, s.start));
      parts = [...parts, { type: "token", key: state.nextKey, option }];
      const english = EN_OPTIONS.includes(option) || (option.kind === "channel" && /\bpost to\s*$/i.test(partsText(state.parts)));
      if (english || (option.id.startsWith("custom-") && !/[\u4e00-\u9fff]/.test(option.label))) {
        parts.push({ type: "text", text: " " });
      }
      return { ...state, parts, value: "", active: 0, menu: null, nextKey: state.nextKey + 1, caret: { pos: 0, n: (state.caret?.n ?? 0) + 1 } };
    }
    case "move":
      if (!s) return state;
      return { ...state, active: (state.active + a.dir + s.options.length) % s.options.length };
    case "setActive":
      return { ...state, active: a.index };
    case "backspace": {
      const parts = [...state.parts];
      const last = parts.pop();
      if (!last) return state;
      if (last.type === "token") return { ...state, parts, menu: null, active: 0, dismissed: false };
      const text = Array.from(last.text).slice(0, -1).join("");
      const cut = text.lastIndexOf(" ") + 1;
      const kept = text.slice(0, cut);
      const pulled = text.slice(cut);
      const nextParts = kept ? [...parts, { type: "text" as const, text: kept }] : parts;
      return {
        ...state,
        parts: nextParts,
        value: pulled + state.value,
        active: 0,
        dismissed: false,
        caret: { pos: pulled.length, n: (state.caret?.n ?? 0) + 1 },
      };
    }
    case "dismiss":
      return { ...state, dismissed: true, menu: null };
    case "openMenu": {
      const token = state.parts.find((p) => p.type === "token" && p.key === a.key);
      if (!token || token.type !== "token") return state;
      if (state.menu?.key === a.key) return { ...state, menu: null };
      const active = Math.max(0, alternatives(catalog, token.option).findIndex((o) => o.id === token.option.id));
      return { ...state, menu: { key: a.key, active } };
    }
    case "menuMove": {
      if (!state.menu) return state;
      const token = state.parts.find((p) => p.type === "token" && p.key === state.menu!.key);
      if (!token || token.type !== "token") return state;
      const n = alternatives(catalog, token.option).length + 1;
      return { ...state, menu: { ...state.menu, active: (state.menu.active + a.dir + n) % n } };
    }
    case "menuHover":
      return state.menu ? { ...state, menu: { ...state.menu, active: a.index } } : state;
    case "closeMenu":
      return { ...state, menu: null };
    case "replace":
      return {
        ...state,
        parts: state.parts.map((p) => (p.type === "token" && p.key === a.key ? { ...p, option: a.option } : p)),
        menu: null,
      };
    case "remove": {
      const i = state.parts.findIndex((p) => p.type === "token" && p.key === a.key);
      if (i < 0) return state;
      const parts = [...state.parts];
      parts.splice(i, 1);
      const prev = parts[i - 1];
      const next = parts[i];
      if (prev?.type === "text" && next?.type === "text") {
        const joined = prev.text.endsWith(" ") && next.text.startsWith(" ") ? prev.text + next.text.slice(1) : prev.text + next.text;
        parts.splice(i - 1, 2, { type: "text", text: joined });
      }
      return { ...state, parts, menu: null };
    }
    case "reset":
      return { ...EMPTY, nextKey: state.nextKey };
  }
}
