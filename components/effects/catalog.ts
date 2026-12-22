import type { EffectKind } from "@/lib/effect-scene";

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
] as const satisfies readonly [EffectKind, string, string, string][];

export const effectPages = effects.map(([slug, en, zh]) => ({
  slug, path: `/effects/${slug}`, label: { en, zh },
}));
