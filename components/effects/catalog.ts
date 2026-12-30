import type { EffectKind } from "@/lib/effect-scene";
import type { SoundName } from "@/lib/sounds";

export type EffectCategory = "3D" | "Pointer" | "Image" | "Type";
export type EffectArtwork = "aurora" | "architecture" | "dusk";

export const effects = [
  ["dot-globe", "Dot globe", "点阵星球", "3D"],
  ["halftone-globe", "Halftone globe", "半调球面", "3D"],
  ["magnetic-dots", "Magnetic dots", "磁吸点阵", "Pointer"],
  ["dot-swarm", "Dot swarm", "粒子聚合", "Pointer"],
  ["image-ripple", "Image ripple", "图片涟漪", "Image"],
  ["ink-bloom", "Ink bloom", "墨水扩散", "Image"],
  ["genie", "Genie", "吸入收起", "Image"],
  ["dust-delete", "Dust dissolve", "粒子消散", "Image"],
  ["page-peel", "Page peel", "翻页揭示", "Image"],
  ["flap-board", "Flap board", "机械翻牌", "Type"],
] as const satisfies readonly [EffectKind, string, string, EffectCategory][];

export const effectPages = effects.map(([slug, en, zh]) => ({
  slug,
  path: `/effects/${slug}`,
  label: { en, zh },
}));

export type EffectMeta = {
  slug: EffectKind;
  path: string;
  label: { en: string; zh: string };
  category: EffectCategory;
  categoryLabel: { en: string; zh: string };
  description: { en: string; zh: string };
  interactionHint: { en: string; zh: string };
  defaults: {
    speed: number;
    intensity: number;
    text?: string;
    artwork?: EffectArtwork;
  };
  supports: {
    intensity: boolean;
    text: boolean;
    artwork: boolean;
  };
  sounds: readonly SoundName[];
};

export const CATEGORY_LABELS: Record<EffectCategory, { en: string; zh: string }> = {
  "3D": { en: "3D", zh: "3D 空间" },
  Pointer: { en: "Pointer", zh: "指针交互" },
  Image: { en: "Image", zh: "图像转场" },
  Type: { en: "Type", zh: "动态排版" },
};

export const EFFECT_CATALOG: readonly EffectMeta[] = [
  {
    slug: "dot-globe",
    path: "/effects/dot-globe",
    label: { en: "Dot globe", zh: "点阵星球" },
    category: "3D",
    categoryLabel: CATEGORY_LABELS["3D"],
    description: {
      en: "A rotating 3D sphere of 3,900 Fibonacci dots tracing world continents.",
      zh: "由 3,900 个斐波那契点阵构成的旋转地球仪，勾勒出大陆轮廓。",
    },
    interactionHint: {
      en: "Move pointer to steer rotation, or click to pulse.",
      zh: "移动指针控制旋转方向，点击画布触发脉冲旋转。",
    },
    defaults: { speed: 1, intensity: 1 },
    supports: { intensity: true, text: false, artwork: false },
    sounds: ["glide", "softTap", "glint"],
  },
  {
    slug: "halftone-globe",
    path: "/effects/halftone-globe",
    label: { en: "Halftone globe", zh: "半调球面" },
    category: "3D",
    categoryLabel: CATEGORY_LABELS["3D"],
    description: {
      en: "A directional-lit halftone sphere where dot radius scales with surface light.",
      zh: "受定向光照影响的半调球体，点的半径随表面明暗平滑变化。",
    },
    interactionHint: {
      en: "Sweep across the sphere to orbit, or click to spin.",
      zh: "横向滑动指针调整视角，点击画布加速旋转。",
    },
    defaults: { speed: 1, intensity: 1 },
    supports: { intensity: true, text: false, artwork: false },
    sounds: ["glint", "glide", "softTap"],
  },
  {
    slug: "magnetic-dots",
    path: "/effects/magnetic-dots",
    label: { en: "Magnetic dots", zh: "磁吸点阵" },
    category: "Pointer",
    categoryLabel: CATEGORY_LABELS.Pointer,
    description: {
      en: "A spring-physics grid of 1,120 dots that leans toward your cursor and ripples on click.",
      zh: "由 1,120 个粒子组成的弹簧网格，随指针磁吸偏移并在点击时向外扩散冲击波。",
    },
    interactionHint: {
      en: "Hover to attract nearby dots, click to send a shockwave.",
      zh: "悬停吸引周围点阵，点击释放环形冲击波。",
    },
    defaults: { speed: 1, intensity: 1 },
    supports: { intensity: true, text: false, artwork: false },
    sounds: ["slideTick", "pop", "softTap"],
  },
  {
    slug: "dot-swarm",
    path: "/effects/dot-swarm",
    label: { en: "Dot swarm", zh: "粒子聚合" },
    category: "Pointer",
    categoryLabel: CATEGORY_LABELS.Pointer,
    description: {
      en: "An orbital particle cloud that gathers around your cursor and bursts outward on tap.",
      zh: "环绕轨道流动的粒子星云，靠近指针时聚拢，点击时向四周扩散。",
    },
    interactionHint: {
      en: "Guide the swarm with your pointer, click to disperse.",
      zh: "移动指针引导粒子群聚集，点击触发扩散波纹。",
    },
    defaults: { speed: 1, intensity: 1 },
    supports: { intensity: true, text: false, artwork: false },
    sounds: ["waveRipple", "slideGrab", "glint"],
  },
  {
    slug: "image-ripple",
    path: "/effects/image-ripple",
    label: { en: "Image ripple", zh: "图片涟漪" },
    category: "Image",
    categoryLabel: CATEGORY_LABELS.Image,
    description: {
      en: "A radial water-surface distortion wave radiating from the exact point you click.",
      zh: "以点击位置为圆心向外扩散的水面波纹折射效果。",
    },
    interactionHint: {
      en: "Click anywhere on the artwork to drop a ripple.",
      zh: "点击画面任意位置，从落点激起涟漪。",
    },
    defaults: { speed: 1, intensity: 1, artwork: "aurora" },
    supports: { intensity: true, text: false, artwork: true },
    sounds: ["waveRipple", "plop", "glint"],
  },
  {
    slug: "ink-bloom",
    path: "/effects/ink-bloom",
    label: { en: "Ink bloom", zh: "墨水扩散" },
    category: "Image",
    categoryLabel: CATEGORY_LABELS.Image,
    description: {
      en: "An organic ink mask that blooms outward from your click point to reveal or clear the image.",
      zh: "从点击处有机晕染开的墨水遮罩，平滑揭示或收起图像。",
    },
    interactionHint: {
      en: "Click to bloom or recede from the pointer origin.",
      zh: "点击画面从落点晕染展开或收起图像。",
    },
    defaults: { speed: 1, intensity: 1, artwork: "dusk" },
    supports: { intensity: true, text: false, artwork: true },
    sounds: ["plop", "hush", "glint"],
  },
  {
    slug: "genie",
    path: "/effects/genie",
    label: { en: "Genie", zh: "吸入收起" },
    category: "Image",
    categoryLabel: CATEGORY_LABELS.Image,
    description: {
      en: "A classic macOS dock-style funnel warp that pulls the frame into your click coordinate.",
      zh: "经典的桌面收起吸入变形，将整张画面沿漏斗曲线折叠至点击位置。",
    },
    interactionHint: {
      en: "Click along the bottom edge to minimize or restore.",
      zh: "点击画面任意位置触发吸入收起或还原展开。",
    },
    defaults: { speed: 1, intensity: 1, artwork: "architecture" },
    supports: { intensity: false, text: false, artwork: true },
    sounds: ["glide", "close", "pop"],
  },
  {
    slug: "dust-delete",
    path: "/effects/dust-delete",
    label: { en: "Dust dissolve", zh: "粒子消散" },
    category: "Image",
    categoryLabel: CATEGORY_LABELS.Image,
    description: {
      en: "Breaks the image into 2,560 micro-tiles that drift upward and dissolve like ash.",
      zh: "将图像拆解为 2,560 个微粒切片，如微尘般飘散或重新凝聚。",
    },
    interactionHint: {
      en: "Click to dissolve into particles, click again to reassemble.",
      zh: "点击让画面化作微尘消散，再次点击重新凝聚。",
    },
    defaults: { speed: 1, intensity: 1, artwork: "dusk" },
    supports: { intensity: true, text: false, artwork: true },
    sounds: ["hush", "slideTick", "reset"],
  },
  {
    slug: "page-peel",
    path: "/effects/page-peel",
    label: { en: "Page peel", zh: "翻页揭示" },
    category: "Image",
    categoryLabel: CATEGORY_LABELS.Image,
    description: {
      en: "A tactile paper-curl corner fold with live pointer tracking and soft cast shadows.",
      zh: "随指针实时卷曲的纸张翻页效果，带有柔和折痕高光与投影。",
    },
    interactionHint: {
      en: "Move across the corner to curl, click to flip the page.",
      zh: "移动指针卷起页角，点击完成翻页或合上。",
    },
    defaults: { speed: 1, intensity: 1, artwork: "architecture" },
    supports: { intensity: false, text: false, artwork: true },
    sounds: ["cardPlace", "glide", "softTap"],
  },
  {
    slug: "flap-board",
    path: "/effects/flap-board",
    label: { en: "Flap board", zh: "机械翻牌" },
    category: "Type",
    categoryLabel: CATEGORY_LABELS.Type,
    description: {
      en: "A split-flap departure display that cascades mechanical letter tiles into place.",
      zh: "复古车站机械翻牌显示屏，字符逐列翻动并锁定目标文字。",
    },
    interactionHint: {
      en: "Click the board or edit the text below to trigger a flip.",
      zh: "点击翻牌面板或在下方输入文字，触发机械翻动。",
    },
    defaults: { speed: 1, intensity: 1, text: "ONE UI" },
    supports: { intensity: false, text: true, artwork: false },
    sounds: ["clack", "tick", "notch"],
  },
];

export const EFFECT_CATEGORIES: readonly {
  slug: EffectCategory;
  label: { en: string; zh: string };
  count: number;
}[] = (["3D", "Pointer", "Image", "Type"] as const).map((slug) => ({
  slug,
  label: CATEGORY_LABELS[slug],
  count: EFFECT_CATALOG.filter((item) => item.category === slug).length,
}));

export const EFFECT_ARTWORKS: readonly {
  id: EffectArtwork;
  label: { en: string; zh: string };
  swatch: string;
}[] = [
  {
    id: "aurora",
    label: { en: "Aurora", zh: "极光" },
    swatch: "linear-gradient(135deg, #0d2b45 0%, #2dd4bf 55%, #818cf8 100%)",
  },
  {
    id: "architecture",
    label: { en: "Architecture", zh: "建筑" },
    swatch: "linear-gradient(135deg, #1f2937 0%, #94a3b8 55%, #f8fafc 100%)",
  },
  {
    id: "dusk",
    label: { en: "Dusk", zh: "暮色" },
    swatch: "linear-gradient(135deg, #231945 0%, #cf596b 55%, #fbb478 100%)",
  },
];

export const EFFECT_PRESETS: readonly {
  id: string;
  label: { en: string; zh: string };
  speed: number;
  intensity: number;
}[] = [
  { id: "subtle", label: { en: "Subtle", zh: "轻柔" }, speed: 0.8, intensity: 0.45 },
  { id: "balanced", label: { en: "Balanced", zh: "均衡" }, speed: 1, intensity: 1 },
  { id: "dramatic", label: { en: "Dramatic", zh: "强烈" }, speed: 1.35, intensity: 1.75 },
  { id: "slow-mo", label: { en: "Slow-Mo", zh: "慢动作" }, speed: 0.35, intensity: 1.15 },
];

export const FLAP_WORD_PRESETS = ["ONE UI", "DEPARTURE", "TOKYO 09", "LAUNCH"] as const;

export function getEffectMeta(slug: EffectKind): EffectMeta {
  return EFFECT_CATALOG.find((item) => item.slug === slug) ?? EFFECT_CATALOG[0];
}
