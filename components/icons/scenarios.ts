import type { IconCategorySlug } from "@/lib/catalog-modules";
import { classifyIconScenario } from "@/lib/icon-classifier";
import type { IconPackId } from "./packs";

export interface UnifiedIconItem {
  pack: IconPackId;
  name: string;
  body: string;
  width: number;
  height: number;
}

export interface IconIndexEntry {
  pack: IconPackId;
  scenario: IconCategorySlug;
  name: string;
  compactName: string;
  width: number;
  height: number;
  chunkId: string;
  chunkOffset: number;
}

export interface IconIndexData {
  all: IconIndexEntry[];
  byScenario: Map<IconCategorySlug, IconIndexEntry[]>;
}

interface RawIconIndexPayload {
  packs: IconPackId[];
  dims: [number, number][];
  chunkSize: number;
  scenarios: [IconCategorySlug, string, string][];
}

export const SCENARIO_LOAD_ORDER: readonly IconCategorySlug[] = [
  "navigation",
  "actions",
  "communication",
  "media",
  "files",
  "layout",
  "system",
  "status",
  "commerce",
  "development",
  "users",
  "brands",
  "other",
];

let indexCache: IconIndexData | null = null;
let indexPromise: Promise<IconIndexData> | null = null;

const chunkCache = new Map<string, string[]>();
const chunkPromises = new Map<string, Promise<string[]>>();

export function getScenarioForIcon(
  pack: IconPackId,
  name: string,
): IconCategorySlug {
  return classifyIconScenario(pack, name) as IconCategorySlug;
}

export function getCachedIconIndex(): IconIndexData | null {
  return indexCache;
}

export function loadIconIndex(): Promise<IconIndexData> {
  if (indexCache) return Promise.resolve(indexCache);
  if (indexPromise) return indexPromise;

  indexPromise = fetch("/icons-data/index.json")
    .then((res) => {
      if (!res.ok) throw new Error("Failed to load icon index");
      return res.json() as Promise<RawIconIndexPayload>;
    })
    .then((raw) => {
      const all: IconIndexEntry[] = [];
      const byScenario = new Map<IconCategorySlug, IconIndexEntry[]>();
      const chunkSize = raw.chunkSize;

      for (const [scenario, packCodes, joinedNames] of raw.scenarios) {
        const names = joinedNames ? joinedNames.split("\n") : [];
        const list = new Array<IconIndexEntry>(names.length);

        for (let i = 0; i < names.length; i++) {
          const packIdx = Number.parseInt(packCodes[i], 36);
          const name = names[i];
          const [width, height] = raw.dims[packIdx] ?? [24, 24];
          const chunkIdx = Math.floor(i / chunkSize);
          const entry: IconIndexEntry = {
            pack: raw.packs[packIdx],
            scenario,
            name,
            compactName: name.replace(/-/g, ""),
            width,
            height,
            chunkId: `${scenario}-${chunkIdx}`,
            chunkOffset: i - chunkIdx * chunkSize,
          };
          list[i] = entry;
          all.push(entry);
        }

        byScenario.set(scenario, list);
      }

      const data: IconIndexData = { all, byScenario };
      indexCache = data;
      indexPromise = null;
      return data;
    })
    .catch((err) => {
      indexPromise = null;
      throw err;
    });

  return indexPromise;
}

export function getCachedIconChunk(chunkId: string): string[] | undefined {
  return chunkCache.get(chunkId);
}

export function getCachedIconBody(entry: IconIndexEntry): string | undefined {
  return chunkCache.get(entry.chunkId)?.[entry.chunkOffset];
}

export function loadIconChunk(chunkId: string): Promise<string[]> {
  const cached = chunkCache.get(chunkId);
  if (cached) return Promise.resolve(cached);

  const existing = chunkPromises.get(chunkId);
  if (existing) return existing;

  const promise = fetch(`/icons-data/chunks/${chunkId}.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`Failed to load icon chunk: ${chunkId}`);
      return res.json() as Promise<string[]>;
    })
    .then((bodies) => {
      chunkCache.set(chunkId, bodies);
      chunkPromises.delete(chunkId);
      return bodies;
    })
    .catch((err) => {
      chunkPromises.delete(chunkId);
      throw err;
    });

  chunkPromises.set(chunkId, promise);
  return promise;
}

export function findIconInIndex(
  index: IconIndexData,
  pack: IconPackId,
  name: string,
): IconIndexEntry | null {
  const scenario = getScenarioForIcon(pack, name);
  const scenarioItems = index.byScenario.get(scenario);
  if (scenarioItems) {
    const found = scenarioItems.find(
      (entry) => entry.pack === pack && entry.name === name,
    );
    if (found) return found;
  }
  return (
    index.all.find((entry) => entry.pack === pack && entry.name === name) ??
    null
  );
}

const ZH_KEYWORD_MAP: readonly (readonly [string, readonly string[]])[] = [
  ["首页", ["home", "house"]],
  ["主页", ["home", "house"]],
  ["返回", ["arrow-left", "back", "chevron-left", "undo"]],
  ["前进", ["arrow-right", "forward", "chevron-right"]],
  ["箭头", ["arrow", "chevron"]],
  ["下拉", ["chevron-down", "caret-down"]],
  ["定位", ["map-pin", "location", "pin", "compass"]],
  ["地图", ["map", "globe"]],
  ["搜索", ["search", "find", "zoom"]],
  ["查找", ["search", "find"]],
  ["添加", ["plus", "add"]],
  ["新建", ["plus", "add", "new"]],
  ["删除", ["trash", "delete", "bin", "remove"]],
  ["关闭", ["close", "x", "cancel"]],
  ["确认", ["check", "tick", "confirm"]],
  ["完成", ["check", "done"]],
  ["复制", ["copy", "duplicate", "clone"]],
  ["粘贴", ["clipboard", "paste"]],
  ["编辑", ["edit", "pencil", "pen"]],
  ["修改", ["edit", "pencil"]],
  ["下载", ["download", "save"]],
  ["上传", ["upload", "cloud-upload"]],
  ["分享", ["share", "forward"]],
  ["刷新", ["refresh", "reload", "sync"]],
  ["筛选", ["filter", "funnel"]],
  ["排序", ["sort", "arrow-up-down"]],
  ["链接", ["link", "chain"]],
  ["播放", ["play"]],
  ["暂停", ["pause"]],
  ["音量", ["volume", "sound", "speaker"]],
  ["静音", ["volume-x", "mute"]],
  ["麦克风", ["mic", "microphone"]],
  ["语音", ["mic", "voice", "audio"]],
  ["相机", ["camera"]],
  ["图片", ["image", "photo", "picture"]],
  ["视频", ["video", "movie", "film"]],
  ["音乐", ["music", "song", "audio"]],
  ["邮件", ["mail", "email", "envelope"]],
  ["邮箱", ["mail", "inbox"]],
  ["发送", ["send", "paper-plane"]],
  ["消息", ["message", "chat", "comment"]],
  ["聊天", ["chat", "message", "bubble"]],
  ["电话", ["phone", "call"]],
  ["通知", ["bell", "notification"]],
  ["提醒", ["bell", "alert"]],
  ["爱心", ["heart", "love"]],
  ["收藏", ["star", "bookmark", "heart"]],
  ["点赞", ["thumb", "like"]],
  ["文件", ["file", "document", "doc"]],
  ["文档", ["file-text", "document", "book"]],
  ["文件夹", ["folder", "directory"]],
  ["目录", ["folder", "list", "menu"]],
  ["附件", ["paperclip", "attach"]],
  ["代码", ["code", "terminal", "braces"]],
  ["终端", ["terminal", "console", "shell"]],
  ["数据库", ["database", "server", "sql"]],
  ["图表", ["chart", "graph", "analytics"]],
  ["设置", ["setting", "gear", "cog", "sliders"]],
  ["主题", ["sun", "moon", "palette"]],
  ["电脑", ["monitor", "laptop", "desktop", "computer"]],
  ["手机", ["smartphone", "mobile", "phone"]],
  ["网络", ["wifi", "globe", "network"]],
  ["蓝牙", ["bluetooth"]],
  ["电池", ["battery"]],
  ["时钟", ["clock", "time", "timer"]],
  ["日历", ["calendar", "date"]],
  ["锁", ["lock", "unlock", "key"]],
  ["安全", ["shield", "lock", "security"]],
  ["警告", ["alert", "warning", "triangle"]],
  ["错误", ["error", "x-circle", "alert"]],
  ["成功", ["check-circle", "success", "verified"]],
  ["帮助", ["help", "question"]],
  ["加载", ["loader", "spinner", "loading"]],
  ["智能", ["sparkle", "bot", "brain", "ai"]],
  ["眼睛", ["eye", "visibility"]],
  ["购物车", ["shopping-cart", "cart"]],
  ["购物", ["shopping", "bag", "store", "cart"]],
  ["支付", ["credit-card", "wallet", "pay"]],
  ["钱包", ["wallet", "money", "coin"]],
  ["标签", ["tag", "label", "badge"]],
  ["礼物", ["gift", "present"]],
  ["快递", ["truck", "package", "delivery"]],
  ["菜单", ["menu", "hamburger", "list"]],
  ["布局", ["layout", "grid", "columns", "sidebar"]],
  ["侧边栏", ["sidebar", "panel"]],
  ["全屏", ["maximize", "fullscreen", "expand"]],
  ["更多", ["more", "ellipsis", "dots"]],
  ["用户", ["user", "person", "account", "profile"]],
  ["团队", ["users", "team", "group"]],
  ["品牌", ["brand", "logo"]],
];

export function expandSearchTerms(rawQuery: string): string[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const terms = new Set<string>([q, q.replace(/\s+/g, "-")]);
  for (const [zh, enList] of ZH_KEYWORD_MAP) {
    if (q.includes(zh) || zh.includes(q)) {
      for (const en of enList) terms.add(en);
    }
  }
  return Array.from(terms);
}
