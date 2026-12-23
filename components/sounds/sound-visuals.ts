import { SOUNDS, type SoundName } from "@/lib/sounds";
import { library, type SoundGroup } from "./catalog";

export type OrbPalette = readonly [string, string, string];

const PALETTES: readonly OrbPalette[] = [
  ["#7c3aed", "#d946ef", "#f9a8d4"],
  ["#f03c97", "#f97c7c", "#fdb06b"],
  ["#12b5a0", "#7bd88a", "#c8ec7a"],
  ["#2563eb", "#38bdf8", "#a5f3fc"],
  ["#f97316", "#fb7185", "#fde047"],
  ["#4f46e5", "#818cf8", "#f0abfc"],
  ["#059669", "#34d399", "#fef08a"],
  ["#e11d48", "#fb7185", "#fdba74"],
  ["#0284c7", "#6366f1", "#c4b5fd"],
  ["#9333ea", "#ec4899", "#fda4af"],
  ["#0d9488", "#2dd4bf", "#bae6fd"],
  ["#d97706", "#f59e0b", "#fef08a"],
];

const GROUP_DESCRIPTIONS: Record<SoundGroup, { en: string; zh: string }> = {
  interaction: {
    en: "Tactile impulse tuned for buttons, switches, and mechanical detents.",
    zh: "面向按钮、开关与机械档位调校的清脆触感脉冲。",
  },
  feedback: {
    en: "Clear confirmation cue shaped for state changes and action results.",
    zh: "用于状态变更与操作结果的清晰确认反馈音。",
  },
  motion: {
    en: "Kinetic sweep designed to follow drags, sliders, and spring motion.",
    zh: "贴合拖拽、滑块与弹性位移节奏的动态扫频音效。",
  },
  navigation: {
    en: "Light spatial transition for tabs, overlays, and view switches.",
    zh: "适合标签切换、浮层展开与页面过渡的轻盈空间音。",
  },
  ai: {
    en: "Soft harmonic phrase signaling assistant thinking and completion.",
    zh: "用于提示智能助手等待授权、思考与回复完成的柔和和声。",
  },
  communication: {
    en: "Warm tonal chime crafted for messages, calls, and live presence.",
    zh: "为消息发送、通知提醒与语音连麦打造的温和提示音。",
  },
  glass: {
    en: "Crystalline resonance with bright overtones and smooth decay.",
    zh: "带有清透泛音与顺滑衰减的玻璃质感共鸣音效。",
  },
};

const CUSTOM_DESCRIPTIONS: Partial<Record<SoundName, { en: string; zh: string }>> = {
  clack: {
    en: "A sharp mechanical strike over a low woody body.",
    zh: "清脆的机械敲击声，伴随短促的低频木质共鸣。",
  },
  glint: {
    en: "Two bright crystalline overtones that shimmer cleanly.",
    zh: "两枚高透明度的清亮泛音，如玻璃轻敲般通透。",
  },
  plop: {
    en: "A playful downward pitch drop with a soft liquid pop.",
    zh: "俏皮的下行音高滑落，呈现轻盈的水滴气泡感。",
  },
  softTap: {
    en: "Subtle damped tap for quiet, high-frequency UI actions.",
    zh: "柔和克制的轻触反馈，适合高频日常点击交互。",
  },
  crinkle: {
    en: "Textured burst of filtered micro-clicks like folded paper.",
    zh: "由多段滤波微脉冲组成的折纸般细腻质感。",
  },
  waveRipple: {
    en: "Layered aquatic sweep blooming into bright harmonic chimes.",
    zh: "层层扩散的水波扫频，逐渐绽放出清澈泛音。",
  },
};

function hashName(name: string) {
  let hash = 2166136261;
  for (let i = 0; i < name.length; i++) {
    hash ^= name.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

export function getOrbPalette(name: SoundName): OrbPalette {
  return PALETTES[hashName(name) % PALETTES.length];
}

export function getOrbGradient(name: SoundName) {
  const [inner, mid, outer] = getOrbPalette(name);
  return `radial-gradient(circle closest-side at 50% 50%, ${inner} 0%, ${mid} 56%, ${outer} 100%)`;
}

export function getSoundMetrics(name: SoundName, pitchScale = 1, echo = 0) {
  const notes = SOUNDS[name];
  const baseMs = Math.max(
    ...notes.map((note) => note.ms + ("at" in note && typeof note.at === "number" ? note.at : 0)),
  );
  const lengthMs = Math.round(baseMs + (echo > 0 ? 95 : 0));

  let peakGain = -1;
  let primaryHz = notes[0]?.hz ?? 440;
  for (const note of notes) {
    const gain = note.gain ?? 0;
    if (gain > peakGain) {
      peakGain = gain;
      primaryHz = note.hz;
    }
  }
  const pitchHz = Math.round((primaryHz * pitchScale) / 10) * 10;

  return { lengthMs, pitchHz };
}

export function getSoundDescription(name: SoundName) {
  const custom = CUSTOM_DESCRIPTIONS[name];
  if (custom) return custom;
  const group = library[name][0];
  return GROUP_DESCRIPTIONS[group];
}
