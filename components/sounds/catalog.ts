import type { SoundName } from "@/lib/sounds";

export const groups = {
  interaction: ["Interaction", "基础交互"],
  feedback: ["Feedback", "结果反馈"],
  motion: ["Motion", "拖拽与移动"],
  navigation: ["Navigation", "导航与系统"],
  ai: ["AI", "智能助手"],
  communication: ["Communication", "沟通协作"],
  glass: ["Glass", "玻璃质感"],
} as const;

export type SoundGroup = keyof typeof groups;
export const library = {
  tap: ["interaction", "轻按"], softTap: ["interaction", "轻触"],
  toggleOn: ["interaction", "开启"], toggleOff: ["interaction", "关闭"],
  stepUp: ["interaction", "步进增加"], stepDown: ["interaction", "步进减少"],
  clack: ["interaction", "机械按键"], tick: ["interaction", "刻度"],
  latch: ["interaction", "锁定"], notch: ["interaction", "档位"],
  dial: ["interaction", "旋钮"], reset: ["interaction", "重置"],
  copy: ["feedback", "复制"], success: ["feedback", "成功"], error: ["feedback", "错误"],
  undo: ["feedback", "撤销"], slideConfirm: ["feedback", "滑动确认"],
  buzz: ["feedback", "振动"], bump: ["feedback", "触底"], sigh: ["feedback", "回落"],
  till: ["feedback", "结算"], paid: ["feedback", "已支付"], landed: ["feedback", "已送达"],
  uploadComplete: ["feedback", "上传完成"], downloadComplete: ["feedback", "下载完成"],
  slideGrab: ["motion", "抓取滑块"], slideTick: ["motion", "滑动刻度"],
  slideBack: ["motion", "滑块回弹"], dragStart: ["motion", "拖动开始"],
  dragSnap: ["motion", "拖动吸附"], dragReorder: ["motion", "重新排序"],
  dragReject: ["motion", "无效放置"], cardPlace: ["motion", "卡片归位"],
  toss: ["motion", "抛出"], crinkle: ["motion", "折叠"], drift: ["motion", "漂移"],
  wisp: ["motion", "掠过"], lull: ["motion", "缓动"], float: ["motion", "悬浮"],
  wander: ["motion", "漫游"], drape: ["motion", "落下"],
  tab: ["navigation", "标签切换"], pop: ["navigation", "弹出"], close: ["navigation", "收起"],
  themeLight: ["navigation", "浅色主题"], themeDark: ["navigation", "深色主题"],
  whisk: ["navigation", "快切"], glide: ["navigation", "滑入"], step: ["navigation", "下一步"],
  boot: ["navigation", "启动"], drone: ["navigation", "低鸣"], hush: ["navigation", "静息"],
  purr: ["navigation", "低频提示"],
  agentWaiting: ["ai", "等待授权"], agentDone: ["ai", "任务完成"], answerReady: ["ai", "回复完成"],
  send: ["communication", "发送"], voiceJoin: ["communication", "加入语音"],
  voiceLeave: ["communication", "离开语音"], beacon: ["communication", "通知"],
  perk: ["communication", "消息提示"], hail: ["communication", "呼叫"],
  glint: ["glass", "玻璃轻敲"], waveRipple: ["glass", "水波涟漪"], plop: ["glass", "气泡"],
} as const satisfies Record<SoundName, [SoundGroup, string]>;

export const soundPages = (Object.keys(library) as SoundName[]).map((name) => {
  const [group, zh] = library[name];
  const slug = name.replace(/[A-Z]/g, (character) => "-" + character.toLowerCase());
  const en = name.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase());
  return { name, group, slug, path: `/sounds/${group}/${slug}`, label: { en, zh } };
});

export const soundCategories = (Object.keys(groups) as SoundGroup[]).map((slug) => {
  const [en, zh] = groups[slug];
  return {
    slug, label: { en, zh }, path: `/sounds/${slug}`,
    items: soundPages.filter((item) => item.group === slug),
  };
});
