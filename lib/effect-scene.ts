export type EffectKind =
  | "dot-globe"
  | "halftone-globe"
  | "magnetic-dots"
  | "dot-swarm"
  | "image-ripple"
  | "ink-bloom"
  | "genie"
  | "dust-delete"
  | "page-peel"
  | "flap-board";

export type ArtworkTheme = "aurora" | "architecture" | "dusk";

type Point = { x: number; y: number };

export type Frame = {
  effect: EffectKind;
  time: number;
  age: number;
  progress: number;
  alternate: boolean;
  amount: number;
  pointer: Point & { active: boolean };
  origin: Point;
  text: string;
};

type Pen = CanvasRenderingContext2D;

type SphereDot = {
  x: number;
  y: number;
  z: number;
  field: boolean;
  jitter: number;
};

type CityBeacon = {
  x: number;
  y: number;
  z: number;
};

type ArcPath = {
  points: { x: number; y: number; z: number }[];
  phase: number;
};

type FieldDot = {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  orbit: number;
  layer: number;
  seed: number;
  colorIdx: number;
};

type DustCell = {
  col: number;
  row: number;
  seed: number;
  noise: number;
  phase: number;
  angle: number;
};

type RippleWave = {
  x: number;
  y: number;
  start: number;
};

type ShockWave = {
  x: number;
  y: number;
  start: number;
};

export type Scene = {
  sphere: SphereDot[];
  cities: CityBeacon[];
  arcs: ArcPath[];
  dots: FieldDot[];
  dust: DustCell[];
  art: HTMLCanvasElement;
  trail: HTMLCanvasElement | null;
  paper: HTMLCanvasElement | null;
  blueprint: HTMLCanvasElement | null;
  image: HTMLImageElement | null;
  artwork: ArtworkTheme;
  rotY: number;
  rotX: number;
  rotVel: number;
  lightX: number;
  lightY: number;
  pulseStart: number;
  lastTime: number;
  formation: number;
  ripples: RippleWave[];
  shocks: ShockWave[];
  peelX: number;
  peelY: number;
  peelTargetX: number;
  peelTargetY: number;
  prevText: string;
  boardStart: number;
};

const W = 800;
const H = 500;
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};
const random = (i: number) => {
  const v = Math.sin(93.57 * i + 12.304) * 35712.68;
  return v - Math.floor(v);
};

function makeLut(stops: readonly [number, number, number][], size: number) {
  const out: string[] = [];
  for (let i = 0; i < size; i++) {
    const t = i / (size - 1);
    const scaled = t * (stops.length - 1);
    const idx = Math.min(stops.length - 2, Math.floor(scaled));
    const f = scaled - idx;
    const a = stops[idx];
    const b = stops[idx + 1];
    const r = Math.round(lerp(a[0], b[0], f));
    const g = Math.round(lerp(a[1], b[1], f));
    const bl = Math.round(lerp(a[2], b[2], f));
    out.push(`rgb(${r},${g},${bl})`);
  }
  return out;
}

const HALFTONE_LUT = makeLut(
  [
    [42, 21, 56],
    [107, 39, 79],
    [228, 92, 86],
    [255, 148, 72],
    [255, 241, 204],
  ],
  32
);

const MAGNETIC_LUT = makeLut(
  [
    [76, 108, 138],
    [56, 168, 224],
    [94, 234, 212],
    [255, 184, 88],
  ],
  24
);

const SWARM_COLORS = [
  "#7dd3fc",
  "#a78bfa",
  "#5eead4",
  "#f0abfc",
  "#fde68a",
  "#93c5fd",
];

const LAND_POLYGONS: [number, number][][] = [
  [
    [-168, 66], [-161, 70], [-145, 70], [-131, 69], [-122, 72], [-105, 70], [-92, 72],
    [-81, 69], [-76, 62], [-64, 59], [-55, 52], [-63, 45], [-70, 42], [-76, 35],
    [-80, 26], [-82, 29], [-89, 30], [-97, 26], [-97, 20], [-90, 21], [-87, 21],
    [-84, 15], [-83, 10], [-78, 8], [-84, 8], [-92, 15], [-105, 19], [-110, 24],
    [-117, 32], [-122, 38], [-124, 48], [-133, 56], [-141, 60], [-152, 60], [-163, 55],
  ],
  [
    [-81, 9], [-74, 11], [-67, 10], [-60, 8], [-51, 1], [-42, -3], [-35, -6],
    [-38, -14], [-41, -22], [-49, -27], [-55, -35], [-64, -42], [-67, -54],
    [-73, -53], [-74, -44], [-71, -30], [-71, -18], [-77, -12], [-81, -5], [-79, 2],
  ],
  [
    [-72, 77], [-52, 82], [-28, 83], [-17, 76], [-23, 69], [-36, 64], [-44, 60], [-53, 66], [-61, 72],
  ],
  [
    [-17, 15], [-16, 22], [-10, 32], [-5, 36], [10, 37], [15, 32], [25, 32], [33, 31],
    [38, 22], [43, 12], [51, 12], [46, 3], [41, -5], [40, -16], [35, -24], [30, -31],
    [20, -35], [15, -26], [12, -16], [12, -5], [9, 4], [1, 6], [-8, 5], [-15, 10],
  ],
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [10, 58], [5, 61],
    [13, 67], [24, 71], [32, 70], [42, 68], [46, 62], [60, 69], [72, 73], [98, 77],
    [122, 73], [148, 71], [174, 66], [164, 58], [154, 52], [142, 54], [136, 44],
    [129, 38], [121, 39], [122, 31], [116, 23], [109, 19], [109, 11], [102, 5],
    [98, 16], [90, 22], [84, 17], [78, 8], [72, 20], [66, 25], [57, 26], [59, 22],
    [52, 16], [44, 13], [36, 28], [35, 36], [26, 40], [23, 36], [19, 40], [14, 45],
    [8, 44], [3, 42], [-2, 37],
  ],
  [
    [113, -22], [122, -17], [130, -12], [137, -15], [143, -11], [149, -20],
    [154, -27], [150, -37], [141, -38], [133, -32], [123, -34], [115, -34],
  ],
  [[96, 5], [104, -1], [114, -7], [125, -8], [138, -5], [148, -9], [132, -10], [111, -8]],
  [[130, 31], [136, 35], [141, 41], [145, 44], [141, 36], [135, 33]],
  [[-6, 50], [-5, 55], [-2, 59], [2, 53], [1, 51]],
  [[-10, 52], [-6, 55], [-6, 52]],
  [[44, -13], [50, -15], [47, -25], [44, -21]],
  [[167, -46], [174, -41], [178, -36], [173, -35], [169, -43]],
  [[109, 1], [117, 6], [119, 1], [115, -4], [110, -3]],
];

const CITY_COORDS: [number, number][] = [
  [-122.4, 37.8],
  [-74.0, 40.7],
  [-0.1, 51.5],
  [103.8, 1.3],
  [139.7, 35.7],
];

const ARC_PAIRS: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 0],
];

function lonLatToVec(lon: number, lat: number) {
  const phi = lon * DEG;
  const theta = lat * DEG;
  const cosT = Math.cos(theta);
  return {
    x: cosT * Math.sin(phi),
    y: -Math.sin(theta),
    z: cosT * Math.cos(phi),
  };
}

function onLand(lon: number, lat: number) {
  if (lat < -70) return true;
  for (let p = 0; p < LAND_POLYGONS.length; p++) {
    const polygon = LAND_POLYGONS[p];
    let inside = false;
    let [ax, ay] = polygon[polygon.length - 1];
    for (let i = 0; i < polygon.length; i++) {
      const [bx, by] = polygon[i];
      if ((ay > lat) !== (by > lat) && lon < ax + ((bx - ax) * (lat - ay)) / (by - ay)) {
        inside = !inside;
      }
      ax = bx;
      ay = by;
    }
    if (inside) return true;
  }
  return false;
}

function paintAurora(pen: Pen) {
  const horizon = 328;
  const sky = pen.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, "#040814");
  sky.addColorStop(0.45, "#09172b");
  sky.addColorStop(0.8, "#0f2842");
  sky.addColorStop(1, "#183c54");
  pen.fillStyle = sky;
  pen.fillRect(0, 0, W, horizon);

  for (let i = 0; i < 230; i++) {
    const sx = random(i * 3.1 + 1) * W;
    const sy = random(i * 5.7 + 2) * (horizon - 36);
    const sr = 0.4 + random(i * 7.3) ** 2.4 * 1.6;
    const alpha = 0.25 + random(i * 11.9) * 0.72;
    pen.fillStyle = i % 7 === 0 ? "#fff1d6" : i % 5 === 0 ? "#bae6fd" : "#f1f5f9";
    pen.globalAlpha = alpha * (1 - sy / (horizon * 1.15));
    pen.beginPath();
    pen.arc(sx, sy, sr, 0, TAU);
    pen.fill();
    if (i < 12) {
      pen.strokeStyle = "#e0f2fe";
      pen.lineWidth = 0.6;
      pen.globalAlpha = 0.45;
      pen.beginPath();
      pen.moveTo(sx - 4.5, sy);
      pen.lineTo(sx + 4.5, sy);
      pen.moveTo(sx, sy - 4.5);
      pen.lineTo(sx, sy + 4.5);
      pen.stroke();
    }
  }
  pen.globalAlpha = 1;

  pen.save();
  pen.globalCompositeOperation = "screen";
  const drawCurtain = (
    baseY: number,
    amp1: number,
    amp2: number,
    phase: number,
    height: number,
    bottomColor: string,
    midColor: string,
    topColor: string
  ) => {
    for (let x = -20; x <= W + 20; x += 4) {
      const wave =
        Math.sin(x * 0.0085 + phase) * amp1 +
        Math.cos(x * 0.019 - phase * 1.4) * amp2 +
        Math.sin(x * 0.041 + phase * 2.1) * 8;
      const y = baseY + wave;
      const shimmer = 0.45 + 0.55 * Math.sin(x * 0.065 + phase * 3) ** 2;
      const h = height * (0.65 + 0.5 * random(x * 0.37 + phase * 17));
      const g = pen.createLinearGradient(x, y, x - 14, y - h);
      g.addColorStop(0, bottomColor);
      g.addColorStop(0.32, midColor);
      g.addColorStop(1, topColor);
      pen.strokeStyle = g;
      pen.globalAlpha = shimmer * 0.42;
      pen.lineWidth = 6.5;
      pen.beginPath();
      pen.moveTo(x, y);
      pen.lineTo(x - 14, y - h);
      pen.stroke();
    }
  };
  drawCurtain(210, 42, 18, 0.6, 175, "rgba(56,189,248,0.0)", "rgba(139,92,246,0.55)", "rgba(76,29,149,0)");
  drawCurtain(226, 36, 22, 2.1, 155, "rgba(16,245,160,0.85)", "rgba(6,214,160,0.48)", "rgba(34,211,238,0)");
  drawCurtain(188, 28, 16, 4.2, 130, "rgba(103,255,228,0.72)", "rgba(52,211,153,0.36)", "rgba(124,58,237,0)");
  pen.restore();

  const ridgeLayers = [
    { base: 282, amp: 46, freq: 0.0082, color: "#12243a", rim: "rgba(94,234,212,0.18)" },
    { base: 302, amp: 34, freq: 0.0118, color: "#0b1727", rim: "rgba(56,189,248,0.14)" },
    { base: 318, amp: 20, freq: 0.0175, color: "#060d18", rim: "rgba(16,185,129,0.1)" },
  ];
  for (let l = 0; l < ridgeLayers.length; l++) {
    const layer = ridgeLayers[l];
    pen.beginPath();
    pen.moveTo(0, horizon + 4);
    for (let x = 0; x <= W; x += 3) {
      const peak =
        Math.abs(Math.sin(x * layer.freq + l * 1.9)) * layer.amp +
        Math.cos(x * layer.freq * 2.7 + l) * (layer.amp * 0.32) +
        Math.sin(x * 0.07 + l * 3) * 3.5;
      pen.lineTo(x, layer.base - peak);
    }
    pen.lineTo(W, horizon + 4);
    pen.closePath();
    pen.fillStyle = layer.color;
    pen.fill();
    pen.strokeStyle = layer.rim;
    pen.lineWidth = 1.2;
    pen.stroke();
  }

  const lake = pen.createLinearGradient(0, horizon, 0, H);
  lake.addColorStop(0, "#0b2234");
  lake.addColorStop(0.42, "#071524");
  lake.addColorStop(1, "#030812");
  pen.fillStyle = lake;
  pen.fillRect(0, horizon, W, H - horizon);

  pen.save();
  pen.globalCompositeOperation = "screen";
  const refl = pen.createRadialGradient(410, 392, 16, 410, 405, 310);
  refl.addColorStop(0, "rgba(34,242,174,0.34)");
  refl.addColorStop(0.45, "rgba(56,189,248,0.18)");
  refl.addColorStop(0.8, "rgba(139,92,246,0.08)");
  refl.addColorStop(1, "rgba(0,0,0,0)");
  pen.fillStyle = refl;
  pen.fillRect(0, horizon, W, H - horizon);

  for (let i = 0; i < 65; i++) {
    const ry = horizon + 4 + (i / 65) ** 1.45 * (H - horizon - 8);
    const rx = 120 + random(i * 4.3) * 560;
    const rw = 18 + random(i * 8.1) * 95 * (1 + (ry - horizon) / 170);
    pen.fillStyle = i % 3 === 0 ? "rgba(103,255,228,0.16)" : "rgba(125,211,252,0.11)";
    pen.fillRect(rx - rw * 0.5, ry, rw, 1.3);
  }
  pen.restore();

  pen.fillStyle = "rgba(3,7,14,0.55)";
  pen.fillRect(0, horizon - 1, W, 2.5);
}

function paintArchitecture(pen: Pen) {
  const wall = pen.createLinearGradient(0, 0, W, 360);
  wall.addColorStop(0, "#f2ebe0");
  wall.addColorStop(0.55, "#e2d8c9");
  wall.addColorStop(1, "#c8bca9");
  pen.fillStyle = wall;
  pen.fillRect(0, 0, W, 365);

  const floor = pen.createLinearGradient(0, 360, 0, H);
  floor.addColorStop(0, "#cfc3b1");
  floor.addColorStop(0.55, "#bfb19e");
  floor.addColorStop(1, "#a49581");
  pen.fillStyle = floor;
  pen.fillRect(0, 360, W, H - 360);

  pen.strokeStyle = "rgba(110,96,82,0.16)";
  pen.lineWidth = 1;
  for (let x = 80; x < W; x += 160) {
    pen.beginPath();
    pen.moveTo(x, 0);
    pen.lineTo(x, 360);
    pen.stroke();
  }
  for (let y = 90; y < 360; y += 90) {
    pen.beginPath();
    pen.moveTo(0, y);
    pen.lineTo(W, y);
    pen.stroke();
  }

  const arches = [
    { cx: 185, r: 84, base: 360, depth: 24 },
    { cx: 410, r: 102, base: 360, depth: 30 },
    { cx: 635, r: 84, base: 360, depth: 24 },
  ];
  for (const a of arches) {
    const inner = pen.createLinearGradient(a.cx - a.r, a.base - a.r * 2, a.cx + a.r, a.base);
    inner.addColorStop(0, "#2f2924");
    inner.addColorStop(0.6, "#574d43");
    inner.addColorStop(1, "#847668");
    pen.beginPath();
    pen.moveTo(a.cx - a.r, a.base);
    pen.lineTo(a.cx - a.r, a.base - a.r * 1.15);
    pen.arc(a.cx, a.base - a.r * 1.15, a.r, Math.PI, 0, false);
    pen.lineTo(a.cx + a.r, a.base);
    pen.closePath();
    pen.fillStyle = inner;
    pen.fill();

    pen.save();
    pen.clip();
    const soffit = pen.createLinearGradient(a.cx - a.r, 120, a.cx + a.r, 360);
    soffit.addColorStop(0, "#a89885");
    soffit.addColorStop(1, "#6f6255");
    pen.beginPath();
    pen.moveTo(a.cx - a.r + a.depth, a.base);
    pen.lineTo(a.cx - a.r + a.depth, a.base - a.r * 1.15);
    pen.arc(a.cx + a.depth * 0.65, a.base - a.r * 1.15, a.r, Math.PI, 0, false);
    pen.lineTo(a.cx + a.r + a.depth, a.base);
    pen.lineTo(a.cx - a.r, a.base);
    pen.closePath();
    pen.fillStyle = soffit;
    pen.fill();

    const alcoveLight = pen.createLinearGradient(a.cx - a.r, a.base - 90, a.cx + a.r, a.base);
    alcoveLight.addColorStop(0, "rgba(255,226,176,0.34)");
    alcoveLight.addColorStop(1, "rgba(255,226,176,0)");
    pen.fillStyle = alcoveLight;
    pen.fillRect(a.cx - a.r, a.base - a.r * 2.2, a.r * 2, a.r * 2.2);
    pen.restore();

    pen.strokeStyle = "rgba(255,248,236,0.65)";
    pen.lineWidth = 2;
    pen.beginPath();
    pen.moveTo(a.cx - a.r, a.base);
    pen.lineTo(a.cx - a.r, a.base - a.r * 1.15);
    pen.arc(a.cx, a.base - a.r * 1.15, a.r, Math.PI, 0, false);
    pen.stroke();
  }

  pen.fillStyle = "rgba(56,46,38,0.22)";
  pen.beginPath();
  pen.ellipse(438, 396, 62, 14, 0, 0, TAU);
  pen.fill();

  const sphereGrad = pen.createRadialGradient(394, 336, 6, 410, 352, 42);
  sphereGrad.addColorStop(0, "#fff8eb");
  sphereGrad.addColorStop(0.55, "#d8cab8");
  sphereGrad.addColorStop(1, "#7c6e5f");
  pen.fillStyle = sphereGrad;
  pen.beginPath();
  pen.arc(410, 352, 40, 0, TAU);
  pen.fill();

  pen.save();
  pen.globalCompositeOperation = "multiply";
  const shadow = pen.createLinearGradient(0, 360, 0, H);
  shadow.addColorStop(0, "rgba(92,78,66,0.42)");
  shadow.addColorStop(1, "rgba(92,78,66,0.12)");
  pen.fillStyle = shadow;
  pen.beginPath();
  pen.moveTo(0, 360);
  pen.lineTo(295, 360);
  pen.lineTo(145, H);
  pen.lineTo(0, H);
  pen.closePath();
  pen.fill();
  pen.restore();

  pen.save();
  pen.globalCompositeOperation = "screen";
  const beam = pen.createLinearGradient(90, 0, 560, 480);
  beam.addColorStop(0, "rgba(255,226,168,0.42)");
  beam.addColorStop(0.52, "rgba(255,214,146,0.18)");
  beam.addColorStop(1, "rgba(255,214,146,0)");
  pen.fillStyle = beam;
  pen.beginPath();
  pen.moveTo(45, 0);
  pen.lineTo(310, 0);
  pen.lineTo(745, H);
  pen.lineTo(360, H);
  pen.closePath();
  pen.fill();
  pen.restore();

  for (let i = 0; i < 650; i++) {
    const gx = random(i * 2.9 + 5) * W;
    const gy = random(i * 6.3 + 9) * H;
    pen.fillStyle = i % 2 === 0 ? "rgba(255,250,240,0.22)" : "rgba(84,72,58,0.14)";
    pen.fillRect(gx, gy, 1.4, 1.4);
  }
}

function paintDusk(pen: Pen) {
  const horizon = 316;
  const sky = pen.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, "#10122a");
  sky.addColorStop(0.24, "#2d2148");
  sky.addColorStop(0.5, "#7c395a");
  sky.addColorStop(0.76, "#d9665c");
  sky.addColorStop(0.92, "#f8ad6a");
  sky.addColorStop(1, "#ffe4aa");
  pen.fillStyle = sky;
  pen.fillRect(0, 0, W, horizon);

  const sunX = 516;
  const sunY = 264;
  const halo = pen.createRadialGradient(sunX, sunY, 18, sunX, sunY, 270);
  halo.addColorStop(0, "rgba(255,248,224,0.92)");
  halo.addColorStop(0.22, "rgba(255,204,132,0.52)");
  halo.addColorStop(0.55, "rgba(232,102,94,0.18)");
  halo.addColorStop(1, "rgba(232,102,94,0)");
  pen.fillStyle = halo;
  pen.fillRect(0, 0, W, horizon);

  pen.fillStyle = "#fff9e6";
  pen.beginPath();
  pen.arc(sunX, sunY, 44, 0, TAU);
  pen.fill();

  for (let i = 0; i < 9; i++) {
    const cy = 62 + i * 24;
    const cx = 80 + random(i * 7.1) * 520;
    const cw = 150 + random(i * 3.7) * 240;
    const g = pen.createLinearGradient(cx, cy - 8, cx, cy + 10);
    g.addColorStop(0, "rgba(44,24,58,0.18)");
    g.addColorStop(1, "rgba(255,196,144,0.34)");
    pen.fillStyle = g;
    pen.beginPath();
    pen.ellipse(cx, cy, cw * 0.5, 5 + random(i * 9.2) * 8, 0, 0, TAU);
    pen.fill();
  }

  const headlands = [
    { y: 294, amp: 24, start: 0, end: 470, color: "#5e3650" },
    { y: 304, amp: 32, start: 0, end: 340, color: "#36203c" },
    { y: 312, amp: 26, start: 540, end: W, color: "#271832" },
  ];
  for (let h = 0; h < headlands.length; h++) {
    const hl = headlands[h];
    pen.beginPath();
    pen.moveTo(hl.start, horizon);
    for (let x = hl.start; x <= hl.end; x += 4) {
      const env = Math.sin(((x - hl.start) / (hl.end - hl.start)) * Math.PI);
      const y = hl.y - env * hl.amp * (0.65 + 0.35 * Math.sin(x * 0.025 + h * 2.3));
      pen.lineTo(x, y);
    }
    pen.lineTo(hl.end, horizon);
    pen.closePath();
    pen.fillStyle = hl.color;
    pen.fill();
  }

  const mist = pen.createLinearGradient(0, horizon - 38, 0, horizon + 6);
  mist.addColorStop(0, "rgba(255,204,158,0)");
  mist.addColorStop(0.7, "rgba(255,204,158,0.28)");
  mist.addColorStop(1, "rgba(255,224,178,0.16)");
  pen.fillStyle = mist;
  pen.fillRect(0, horizon - 38, W, 44);

  const sea = pen.createLinearGradient(0, horizon, 0, H);
  sea.addColorStop(0, "#7a4258");
  sea.addColorStop(0.22, "#462644");
  sea.addColorStop(0.58, "#221633");
  sea.addColorStop(1, "#100d20");
  pen.fillStyle = sea;
  pen.fillRect(0, horizon, W, H - horizon);

  for (let i = 0; i < 82; i++) {
    const t = (i / 82) ** 1.55;
    const wy = horizon + 3 + t * (H - horizon - 6);
    const spread = 24 + t * 140;
    const wx = sunX + (random(i * 5.3) - 0.5) * spread * 1.4;
    const ww = 16 + (1 - t * 0.3) * 58 * (0.45 + random(i * 8.9) * 0.8);
    pen.fillStyle = t < 0.35 ? "rgba(255,244,204,0.62)" : "rgba(250,164,104,0.36)";
    pen.fillRect(wx - ww * 0.5, wy, ww, 1.4 + t * 1.4);
  }
}

export function setSceneArtwork(scene: Scene, theme: ArtworkTheme) {
  scene.artwork = theme;
  if (scene.art.width === 0) return;
  const pen = scene.art.getContext("2d");
  if (!pen) return;
  pen.save();
  pen.setTransform(1.8, 0, 0, 1.8, 0, 0);
  if (theme === "architecture") paintArchitecture(pen);
  else if (theme === "dusk") paintDusk(pen);
  else paintAurora(pen);
  pen.restore();
}

function makePaperCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d");
  if (!c) return canvas;
  const base = c.createRadialGradient(W * 0.5, H * 0.45, 60, W * 0.5, H * 0.5, 540);
  base.addColorStop(0, "#f5efe1");
  base.addColorStop(0.7, "#ede3ce");
  base.addColorStop(1, "#dfd2b8");
  c.fillStyle = base;
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 1800; i++) {
    const x = random(i * 3.7 + 1) * W;
    const y = random(i * 7.1 + 3) * H;
    const r = 0.5 + random(i * 11.3) * 1.3;
    c.fillStyle = i % 3 === 0 ? "rgba(128,108,82,0.08)" : "rgba(255,252,244,0.22)";
    c.fillRect(x, y, r, r);
  }
  c.strokeStyle = "rgba(120,104,84,0.05)";
  c.lineWidth = 0.8;
  for (let i = 0; i < 110; i++) {
    const x = random(i * 9.7) * W;
    const y = random(i * 4.9) * H;
    const a = random(i * 13.1) * TAU;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16);
    c.stroke();
  }
  return canvas;
}

function makeBlueprintCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d");
  if (!c) return canvas;
  const bg = c.createRadialGradient(W * 0.5, H * 0.5, 40, W * 0.5, H * 0.5, 520);
  bg.addColorStop(0, "#121926");
  bg.addColorStop(1, "#090d14");
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);

  c.strokeStyle = "rgba(125,168,214,0.07)";
  c.lineWidth = 1;
  for (let x = 20; x < W; x += 20) {
    c.beginPath();
    c.moveTo(x + 0.5, 0);
    c.lineTo(x + 0.5, H);
    c.stroke();
  }
  for (let y = 20; y < H; y += 20) {
    c.beginPath();
    c.moveTo(0, y + 0.5);
    c.lineTo(W, y + 0.5);
    c.stroke();
  }

  c.strokeStyle = "rgba(148,197,245,0.14)";
  for (let x = 80; x < W; x += 80) {
    c.beginPath();
    c.moveTo(x + 0.5, 0);
    c.lineTo(x + 0.5, H);
    c.stroke();
  }
  for (let y = 80; y < H; y += 80) {
    c.beginPath();
    c.moveTo(0, y + 0.5);
    c.lineTo(W, y + 0.5);
    c.stroke();
  }

  c.strokeStyle = "rgba(148,197,245,0.28)";
  c.strokeRect(24.5, 24.5, W - 49, H - 49);

  const ticks: [number, number][] = [
    [160, 160], [400, 250], [640, 160], [160, 340], [640, 340],
  ];
  for (const [tx, ty] of ticks) {
    c.beginPath();
    c.moveTo(tx - 6, ty);
    c.lineTo(tx + 6, ty);
    c.moveTo(tx, ty - 6);
    c.lineTo(tx, ty + 6);
    c.stroke();
  }

  c.fillStyle = "rgba(148,197,245,0.42)";
  c.font = "500 10px ui-monospace, monospace";
  c.fillText("SHEET 01 / STUDIO EDITION", 40, 48);
  c.fillText("16:10  //  800 x 500", W - 158, 48);
  c.fillText("UNDERLAY GRID", 40, H - 38);
  return canvas;
}

export function makeScene(effect: EffectKind, artwork: ArtworkTheme = "aurora"): Scene {
  const isGlobe = effect === "dot-globe" || effect === "halftone-globe";
  const sphereCount = effect === "dot-globe" ? 4200 : effect === "halftone-globe" ? 2600 : 0;
  const sphere: SphereDot[] = Array.from({ length: sphereCount }, (_, index) => {
    const y = 1 - (index + 0.5) / (sphereCount * 0.5);
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const angle = index * 2.39996323;
    const x = radius * Math.sin(angle);
    const z = radius * Math.cos(angle);
    const field =
      effect === "dot-globe"
        ? onLand((Math.atan2(x, z) * 360) / TAU, (-Math.asin(y) * 360) / TAU)
        : false;
    return { x, y, z, field, jitter: random(index * 1.7 + 3) };
  });

  const cities: CityBeacon[] =
    effect === "dot-globe" ? CITY_COORDS.map(([lon, lat]) => lonLatToVec(lon, lat)) : [];

  const arcs: ArcPath[] =
    effect === "dot-globe"
      ? ARC_PAIRS.map(([a, b], idx) => {
          const va = cities[a];
          const vb = cities[b];
          const points: { x: number; y: number; z: number }[] = [];
          const steps = 28;
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const px = lerp(va.x, vb.x, t);
            const py = lerp(va.y, vb.y, t);
            const pz = lerp(va.z, vb.z, t);
            const len = Math.hypot(px, py, pz) || 1;
            const lift = 1 + Math.sin(t * Math.PI) * 0.17;
            points.push({ x: (px / len) * lift, y: (py / len) * lift, z: (pz / len) * lift });
          }
          return { points, phase: idx * 0.21 };
        })
      : [];

  let dots: FieldDot[] = [];
  if (effect === "magnetic-dots") {
    const cols = 44;
    const rows = 28;
    const padX = 32;
    const padY = 26;
    const stepX = (W - padX * 2) / (cols - 1);
    const stepY = (H - padY * 2) / (rows - 1);
    dots = Array.from({ length: cols * rows }, (_, i) => {
      const ox = padX + (i % cols) * stepX;
      const oy = padY + Math.floor(i / cols) * stepY;
      return {
        ox, oy, x: ox, y: oy, vx: 0, vy: 0,
        phase: random(i) * TAU,
        orbit: random(i + 50),
        layer: 0.5,
        seed: random(i + 120),
        colorIdx: i % SWARM_COLORS.length,
      };
    });
  } else if (effect === "dot-swarm") {
    dots = Array.from({ length: 1400 }, (_, i) => ({
      ox: W * 0.5, oy: H * 0.5, x: W * 0.5, y: H * 0.5, vx: 0, vy: 0,
      phase: random(i * 1.3 + 7) * TAU,
      orbit: Math.sqrt(random(i * 2.1 + 50)),
      layer: random(i * 3.7 + 19),
      seed: random(i * 5.1 + 91),
      colorIdx: Math.floor(random(i * 2.9 + 11) * SWARM_COLORS.length),
    }));
  }

  const dust: DustCell[] =
    effect === "dust-delete"
      ? Array.from({ length: 64 * 40 }, (_, i) => {
          const col = i % 64;
          const row = Math.floor(i / 64);
          return {
            col,
            row,
            seed: random(i * 1.9 + 3),
            noise: random(i * 4.3 + 17),
            phase: random(i * 6.7 + 31) * TAU,
            angle: (random(i * 8.1 + 5) - 0.5) * 2.4,
          };
        })
      : [];

  const needsArt = !isGlobe && effect !== "magnetic-dots" && effect !== "dot-swarm" && effect !== "flap-board";
  const art = document.createElement("canvas");
  if (needsArt) {
    art.width = 1440;
    art.height = 900;
  }

  let trail: HTMLCanvasElement | null = null;
  if (effect === "dot-swarm") {
    trail = document.createElement("canvas");
    trail.width = W;
    trail.height = H;
    const tctx = trail.getContext("2d");
    if (tctx) {
      tctx.fillStyle = "#0a0c12";
      tctx.fillRect(0, 0, W, H);
    }
  }

  const scene: Scene = {
    sphere,
    cities,
    arcs,
    dots,
    dust,
    art,
    trail,
    paper: effect === "ink-bloom" ? makePaperCanvas() : null,
    blueprint: effect === "page-peel" ? makeBlueprintCanvas() : null,
    image: null,
    artwork,
    rotY: 0,
    rotX: 0.14,
    rotVel: 0,
    lightX: -0.45,
    lightY: -0.45,
    pulseStart: -10,
    lastTime: -1,
    formation: 0,
    ripples: [],
    shocks: [],
    peelX: W,
    peelY: H,
    peelTargetX: W,
    peelTargetY: H,
    prevText: "STUDIO",
    boardStart: -10,
  };

  if (needsArt) setSceneArtwork(scene, artwork);
  return scene;
}

export function triggerScene(
  scene: Scene,
  effect: EffectKind,
  time: number,
  origin: Point,
  text: string
) {
  if (effect === "image-ripple") {
    scene.ripples.push({ x: origin.x * W, y: origin.y * H, start: time });
    if (scene.ripples.length > 4) scene.ripples.shift();
  } else if (effect === "magnetic-dots") {
    scene.shocks.push({ x: origin.x * W, y: origin.y * H, start: time });
    if (scene.shocks.length > 3) scene.shocks.shift();
  } else if (effect === "dot-swarm") {
    scene.formation = (scene.formation + 1) % 4;
  } else if (effect === "halftone-globe" || effect === "dot-globe") {
    scene.pulseStart = time;
    scene.rotVel += 0.24;
  } else if (effect === "flap-board") {
    scene.boardStart = time;
    scene.prevText = text;
  }
}

export function sceneNeedsFrame(scene: Scene, effect: EffectKind, time: number, age: number, pointerActive: boolean) {
  if (
    effect === "dot-globe" ||
    effect === "halftone-globe" ||
    effect === "magnetic-dots" ||
    effect === "dot-swarm"
  ) {
    return true;
  }
  if (effect === "image-ripple") {
    return scene.ripples.some((r) => time - r.start < 2.25);
  }
  if (effect === "flap-board") return age < 1.85;
  if (effect === "dust-delete") return age < 1.45;
  if (effect === "ink-bloom") return age < 1.25;
  if (effect === "genie") return age < 1.05;
  if (effect === "page-peel") {
    return (
      age < 1.1 ||
      pointerActive ||
      Math.hypot(scene.peelTargetX - scene.peelX, scene.peelTargetY - scene.peelY) > 0.8
    );
  }
  return age < 1;
}

function drawDotGlobe(c: Pen, scene: Scene, f: Frame) {
  const { pointer, amount, time } = f;
  const targetY = pointer.active ? (pointer.x - 0.5) * 2.6 : 0;
  const targetX = pointer.active ? (pointer.y - 0.5) * 0.72 : 0.14 + Math.sin(time * 0.35) * 0.06;
  scene.rotVel *= 0.94;
  scene.rotY += (targetY - scene.rotY) * 0.07 + scene.rotVel * 0.14;
  scene.rotX += (targetX - scene.rotX) * 0.07;

  const yaw = 0.55 + time * 0.19 + scene.rotY;
  const pitch = clamp(scene.rotX, -0.42, 0.42);
  const sinY = Math.sin(yaw);
  const cosY = Math.cos(yaw);
  const sinX = Math.sin(pitch);
  const cosX = Math.cos(pitch);
  const pulse = clamp(1 - (time - scene.pulseStart) * 0.9);
  const scale = 192 + pulse * 8 * amount;

  const bg = c.createRadialGradient(400, 250, 30, 400, 250, 340);
  bg.addColorStop(0, "#0d1a2d");
  bg.addColorStop(0.6, "#080d16");
  bg.addColorStop(1, "#05070c");
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);

  c.save();
  c.translate(400, 250);

  const halo = c.createRadialGradient(0, 0, scale * 0.82, 0, 0, scale * 1.24);
  halo.addColorStop(0, "rgba(56,189,248,0)");
  halo.addColorStop(0.54, "rgba(56,189,248,0.22)");
  halo.addColorStop(0.76, "rgba(99,102,241,0.11)");
  halo.addColorStop(1, "rgba(15,23,42,0)");
  c.fillStyle = halo;
  c.beginPath();
  c.arc(0, 0, scale * 1.24, 0, TAU);
  c.fill();

  const core = c.createRadialGradient(-scale * 0.34, -scale * 0.32, scale * 0.1, 0, 0, scale);
  core.addColorStop(0, "#10243d");
  core.addColorStop(0.65, "#091321");
  core.addColorStop(1, "#050a12");
  c.fillStyle = core;
  c.beginPath();
  c.arc(0, 0, scale * 0.995, 0, TAU);
  c.fill();

  const rim = c.createRadialGradient(-scale * 0.25, -scale * 0.25, scale * 0.78, 0, 0, scale);
  rim.addColorStop(0, "rgba(125,211,252,0)");
  rim.addColorStop(0.86, "rgba(56,189,248,0.08)");
  rim.addColorStop(1, "rgba(165,243,252,0.42)");
  c.fillStyle = rim;
  c.beginPath();
  c.arc(0, 0, scale, 0, TAU);
  c.fill();

  // draw ocean dots first, then land dots for crisp depth layering without per-frame sorting
  for (let pass = 0; pass < 2; pass++) {
    const drawLand = pass === 1;
    for (let i = 0; i < scene.sphere.length; i++) {
      const d = scene.sphere[i];
      if (d.field !== drawLand) continue;
      const rx = d.x * cosY - d.z * sinY;
      const rz0 = d.x * sinY + d.z * cosY;
      const ry = d.y * cosX - rz0 * sinX;
      const rz = d.y * sinX + rz0 * cosX;
      if (rz < -0.06) continue;
      const depth = clamp((rz + 0.06) / 1.06);
      const light = clamp(rz * 0.62 - rx * 0.45 - ry * 0.48 + 0.45);
      const sx = rx * scale;
      const sy = ry * scale;
      if (!drawLand) {
        c.fillStyle = "#3b6584";
        c.globalAlpha = 0.08 + depth * 0.24;
        c.beginPath();
        c.arc(sx, sy, 0.72 + depth * 0.42, 0, TAU);
        c.fill();
      } else {
        c.fillStyle = light > 0.66 ? "#d8fff8" : light > 0.36 ? "#7ef7e6" : "#38b2ac";
        c.globalAlpha = 0.24 + depth * 0.74;
        const r = (1.35 + depth * 1.45) * (0.88 + d.jitter * 0.24);
        c.beginPath();
        c.arc(sx, sy, r, 0, TAU);
        c.fill();
      }
    }
  }

  c.globalAlpha = 1;
  for (let a = 0; a < scene.arcs.length; a++) {
    const arc = scene.arcs[a];
    const pts = arc.points;
    const head = (time * 0.42 + arc.phase) % 1;
    c.lineWidth = 1.45;
    for (let s = 0; s < pts.length - 1; s++) {
      const p0 = pts[s];
      const p1 = pts[s + 1];
      const x0 = p0.x * cosY - p0.z * sinY;
      const z0a = p0.x * sinY + p0.z * cosY;
      const y0 = p0.y * cosX - z0a * sinX;
      const z0 = p0.y * sinX + z0a * cosX;

      const x1 = p1.x * cosY - p1.z * sinY;
      const z1a = p1.x * sinY + p1.z * cosY;
      const y1 = p1.y * cosX - z1a * sinX;
      const z1 = p1.y * sinX + z1a * cosX;

      if (z0 < -0.05 && z1 < -0.05) continue;
      const t = s / (pts.length - 1);
      const distToHead = Math.min(Math.abs(t - head), 1 - Math.abs(t - head));
      const packet = Math.exp(-(distToHead ** 2) / 0.008);
      const vis = clamp((Math.min(z0, z1) + 0.05) * 2.5);
      c.strokeStyle = packet > 0.45 ? "#e0f2fe" : "#38bdf8";
      c.globalAlpha = vis * (0.18 + packet * 0.78);
      c.beginPath();
      c.moveTo(x0 * scale, y0 * scale);
      c.lineTo(x1 * scale, y1 * scale);
      c.stroke();
    }
  }

  for (let i = 0; i < scene.cities.length; i++) {
    const city = scene.cities[i];
    const rx = city.x * cosY - city.z * sinY;
    const rz0 = city.x * sinY + city.z * cosY;
    const ry = city.y * cosX - rz0 * sinX;
    const rz = city.y * sinX + rz0 * cosX;
    if (rz < 0.02) continue;
    const sx = rx * scale;
    const sy = ry * scale;
    const ringT = (time * 0.75 + i * 0.23) % 1;
    c.strokeStyle = "#7ef9e8";
    c.lineWidth = 1.2;
    c.globalAlpha = (1 - ringT) * 0.7 * rz;
    c.beginPath();
    c.arc(sx, sy, 3 + ringT * 12, 0, TAU);
    c.stroke();

    c.fillStyle = "#fff7ed";
    c.globalAlpha = 0.95;
    c.beginPath();
    c.arc(sx, sy, 2.7, 0, TAU);
    c.fill();
  }

  c.globalAlpha = 1;
  c.restore();
}

function drawHalftoneGlobe(c: Pen, scene: Scene, f: Frame) {
  const { pointer, amount, time } = f;
  const targetLX = pointer.active ? (pointer.x - 0.5) * 1.9 : Math.cos(time * 0.48) * 0.72;
  const targetLY = pointer.active ? (pointer.y - 0.5) * 1.5 : Math.sin(time * 0.34) * 0.52 - 0.25;
  scene.lightX += (targetLX - scene.lightX) * 0.1;
  scene.lightY += (targetLY - scene.lightY) * 0.1;

  const lLen = Math.hypot(scene.lightX, scene.lightY, 0.85) || 1;
  const lx = scene.lightX / lLen;
  const ly = scene.lightY / lLen;
  const lz = 0.85 / lLen;

  const yaw = 0.35 + time * 0.16;
  const sinY = Math.sin(yaw);
  const cosY = Math.cos(yaw);
  const scale = 188;
  const pulseAge = time - scene.pulseStart;
  const pulseActive = pulseAge >= 0 && pulseAge < 1.3;

  const bg = c.createRadialGradient(400 + lx * 70, 250 + ly * 70, 20, 400, 250, 360);
  bg.addColorStop(0, "#231222");
  bg.addColorStop(0.58, "#130b16");
  bg.addColorStop(1, "#0b070e");
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);

  c.save();
  c.translate(400, 250);

  const drawScanRing = (front: boolean) => {
    c.save();
    c.rotate(-0.26);
    c.strokeStyle = front ? "rgba(255,196,148,0.34)" : "rgba(255,146,110,0.14)";
    c.lineWidth = front ? 1.35 : 1;
    c.beginPath();
    c.ellipse(0, 0, scale * 1.34, scale * 0.32, 0, front ? 0 : Math.PI, front ? Math.PI : TAU);
    c.stroke();
    if (front) {
      const scanAngle = (time * 0.85) % Math.PI;
      const sx = Math.cos(scanAngle) * scale * 1.34;
      const sy = Math.sin(scanAngle) * scale * 0.32;
      c.fillStyle = "#fff1cc";
      c.beginPath();
      c.arc(sx, sy, 2.8, 0, TAU);
      c.fill();
    }
    c.restore();
  };

  drawScanRing(false);

  const rim = c.createRadialGradient(lx * scale * 0.4, ly * scale * 0.4, scale * 0.72, 0, 0, scale * 1.08);
  rim.addColorStop(0, "rgba(255,156,112,0)");
  rim.addColorStop(0.84, "rgba(232,93,86,0.14)");
  rim.addColorStop(1, "rgba(255,214,170,0)");
  c.fillStyle = rim;
  c.beginPath();
  c.arc(0, 0, scale * 1.08, 0, TAU);
  c.fill();

  for (let i = 0; i < scene.sphere.length; i++) {
    const d = scene.sphere[i];
    const rx = d.x * cosY - d.z * sinY;
    const rz = d.x * sinY + d.z * cosY;
    if (rz < 0) continue;
    const ry = d.y;

    const diff = clamp(rx * lx + ry * ly + rz * lz);
    const hx = lx;
    const hy = ly;
    const hz = lz + 1;
    const hLen = Math.hypot(hx, hy, hz) || 1;
    const spec = clamp((rx * hx + ry * hy + rz * hz) / hLen) ** 14;
    const fresnel = (1 - rz) ** 3 * 0.42;

    let waveBoost = 0;
    if (pulseActive) {
      const waveDist = Math.abs(1 - rz - pulseAge * 1.15);
      waveBoost = Math.exp(-(waveDist ** 2) / 0.018) * (1 - pulseAge / 1.3) * 0.55 * amount;
    }

    const lum = clamp(diff * 0.78 + spec * 0.65 + fresnel + waveBoost);
    const lutIdx = Math.min(HALFTONE_LUT.length - 1, Math.floor(lum * HALFTONE_LUT.length));
    const r = (0.65 + lum ** 1.65 * 4.55 + waveBoost * 1.4) * (0.65 + 0.35 * rz);

    c.fillStyle = HALFTONE_LUT[lutIdx];
    c.globalAlpha = 0.25 + 0.75 * rz;
    c.beginPath();
    c.arc(rx * scale, ry * scale, r, 0, TAU);
    c.fill();
  }

  c.globalAlpha = 1;
  drawScanRing(true);
  c.restore();
}

function drawMagneticDots(c: Pen, scene: Scene, f: Frame) {
  const { pointer, amount, time } = f;
  const dt = scene.lastTime < 0 ? 1 : Math.min((time - scene.lastTime) * 60, 2.2);
  scene.lastTime = time;

  const px = pointer.active ? pointer.x * W : W * 0.5 + Math.sin(time * 0.85) * 190;
  const py = pointer.active ? pointer.y * H : H * 0.5 + Math.sin(time * 1.7) * 95;

  const bg = c.createRadialGradient(px, py, 10, px, py, 320);
  bg.addColorStop(0, "rgba(30,58,86,0.34)");
  bg.addColorStop(1, "#0b0e14");
  c.fillStyle = "#0b0e14";
  c.fillRect(0, 0, W, H);
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);

  scene.shocks = scene.shocks.filter((s) => time - s.start < 1.35);

  c.lineCap = "round";
  for (let i = 0; i < scene.dots.length; i++) {
    const d = scene.dots[i];
    const dx = px - d.ox;
    const dy = py - d.oy;
    const dist = Math.hypot(dx, dy) || 1;
    const influence = Math.exp(-(dist * dist) / 14500) * amount;

    // tangential swirl blended with radial magnetic attraction
    let tx = d.ox + (dx * 0.42 - dy * 0.24) * influence;
    let ty = d.oy + (dy * 0.42 + dx * 0.24) * influence;
    let shockEnergy = 0;

    for (let s = 0; s < scene.shocks.length; s++) {
      const sw = scene.shocks[s];
      const age = time - sw.start;
      const sx = d.ox - sw.x;
      const sy = d.oy - sw.y;
      const sDist = Math.hypot(sx, sy) || 1;
      const front = age * 520;
      const ring = Math.exp(-((sDist - front) ** 2) / 1800) * (1 - age / 1.35);
      tx += (sx / sDist) * ring * 44 * amount;
      ty += (sy / sDist) * ring * 44 * amount;
      shockEnergy = Math.max(shockEnergy, ring);
    }

    d.vx = (d.vx + (tx - d.x) * 0.11 * dt) * 0.81 ** dt;
    d.vy = (d.vy + (ty - d.y) * 0.11 * dt) * 0.81 ** dt;
    d.x += d.vx * dt;
    d.y += d.vy * dt;

    const speed = Math.hypot(d.vx, d.vy);
    const disp = Math.hypot(d.x - d.ox, d.y - d.oy);
    const energy = clamp(disp / 44 + speed / 10 + shockEnergy * 0.9);
    const lutIdx = Math.min(MAGNETIC_LUT.length - 1, Math.floor(energy * MAGNETIC_LUT.length));
    const color = MAGNETIC_LUT[lutIdx];
    const radius = 1.65 + energy * 1.9;

    if (energy > 0.42) {
      c.fillStyle = color;
      c.globalAlpha = (energy - 0.35) * 0.22;
      c.beginPath();
      c.arc(d.x, d.y, radius * 2.7, 0, TAU);
      c.fill();
    }

    c.globalAlpha = 0.48 + energy * 0.52;
    if (speed > 0.45) {
      const stretch = Math.min(18, speed * 1.85);
      const nx = d.vx / speed;
      const ny = d.vy / speed;
      c.strokeStyle = color;
      c.lineWidth = radius * 1.6;
      c.beginPath();
      c.moveTo(d.x - nx * stretch * 0.5, d.y - ny * stretch * 0.5);
      c.lineTo(d.x + nx * stretch * 0.5, d.y + ny * stretch * 0.5);
      c.stroke();
    } else {
      c.fillStyle = color;
      c.beginPath();
      c.arc(d.x, d.y, radius, 0, TAU);
      c.fill();
    }
  }

  for (let s = 0; s < scene.shocks.length; s++) {
    const sw = scene.shocks[s];
    const age = time - sw.start;
    const fade = 1 - age / 1.35;
    const radius = age * 520;
    c.strokeStyle = "#5eead4";
    c.globalAlpha = fade * 0.48;
    c.lineWidth = 2.2 * fade;
    c.beginPath();
    c.arc(sw.x, sw.y, radius, 0, TAU);
    c.stroke();

    c.strokeStyle = "#ffb454";
    c.globalAlpha = fade * 0.28;
    c.lineWidth = 1.1;
    c.beginPath();
    c.arc(sw.x, sw.y, Math.max(0, radius - 7), 0, TAU);
    c.stroke();
  }
  c.globalAlpha = 1;
}

function formationTarget(
  form: number,
  d: FieldDot,
  i: number,
  time: number
): [number, number, number] {
  if (form === 0) {
    // 3-arm spiral galaxy
    const arm = (i % 3) * (TAU / 3);
    const r = 16 + d.orbit * 248;
    const twist = arm + r * 0.017 - time * (0.28 + (1 - d.orbit) * 0.35) + (d.seed - 0.5) * 0.55;
    const x = W * 0.5 + Math.cos(twist) * r * 1.18;
    const y = H * 0.5 + Math.sin(twist) * r * 0.64;
    return [x, y, 0.35 + (1 - d.orbit) * 0.65];
  }
  if (form === 1) {
    // interlocking double torus ring
    const ring = i % 2 === 0 ? 1 : -1;
    const u = d.phase + time * 0.42 * ring;
    const v = d.seed * TAU + time * 0.9;
    const major = 152;
    const minor = 38 + d.orbit * 24;
    const cx = (major + minor * Math.cos(v)) * Math.cos(u);
    const cy = (major + minor * Math.cos(v)) * Math.sin(u);
    const cz = minor * Math.sin(v);
    const tilt = ring * 0.52;
    const rx = cx * Math.cos(tilt) - cz * Math.sin(tilt);
    const rz = cx * Math.sin(tilt) + cz * Math.cos(tilt);
    const persp = 440 / (440 - rz);
    return [W * 0.5 + rx * persp * 1.12, H * 0.5 + cy * persp * 0.78, clamp((rz + 180) / 360)];
  }
  if (form === 2) {
    // infinity lissajous ribbon
    const u = d.phase + time * 0.52;
    const braid = (d.seed - 0.5) * 32;
    const x = W * 0.5 + Math.sin(u) * 265 + Math.cos(u * 3) * braid;
    const y = H * 0.5 + Math.sin(u * 2) * 138 + Math.sin(u * 3) * braid;
    const z = (Math.cos(u * 2) + 1) * 0.5;
    return [x, y, z];
  }
  // radial nebula
  const petals = 5;
  const a = d.phase + time * 0.18;
  const shell = 45 + d.orbit * 195 + Math.sin(a * petals + time * 0.8) * 34 * d.orbit;
  const x = W * 0.5 + Math.cos(a) * shell * 1.16;
  const y = H * 0.5 + Math.sin(a) * shell * 0.84;
  return [x, y, 0.3 + Math.sin(a * petals) * 0.35 + d.layer * 0.35];
}

function drawDotSwarm(c: Pen, scene: Scene, f: Frame) {
  const { pointer, amount, time } = f;
  const dt = scene.lastTime < 0 ? 1 : Math.min((time - scene.lastTime) * 60, 2.2);
  const first = scene.lastTime < 0;
  scene.lastTime = time;

  const tctx = scene.trail?.getContext("2d");
  const target = tctx ?? c;

  target.fillStyle = first ? "#0a0c12" : "rgba(10,12,18,0.22)";
  target.fillRect(0, 0, W, H);

  const px = pointer.active ? pointer.x * W : -999;
  const py = pointer.active ? pointer.y * H : -999;

  for (let i = 0; i < scene.dots.length; i++) {
    const d = scene.dots[i];
    const [tx, ty, depth] = formationTarget(scene.formation, d, i, time);
    if (first) {
      d.x = tx;
      d.y = ty;
    }

    let ax = (tx - d.x) * 0.052;
    let ay = (ty - d.y) * 0.052;

    if (pointer.active) {
      const dx = px - d.x;
      const dy = py - d.y;
      const distSq = dx * dx + dy * dy + 600;
      const pull = (3200 / distSq) * amount;
      // tangential vortex swirl around cursor
      ax += (dx * 0.014 - dy * 0.036) * pull;
      ay += (dy * 0.014 + dx * 0.036) * pull;
    }

    d.vx = (d.vx + ax * dt) * 0.86 ** dt;
    d.vy = (d.vy + ay * dt) * 0.86 ** dt;
    d.x += d.vx * dt;
    d.y += d.vy * dt;

    const sparkle = 0.6 + 0.4 * Math.sin(time * 3.4 + d.phase * 5);
    const radius = 0.75 + depth * 1.45 + (d.layer > 0.86 ? 0.65 : 0);
    const color = SWARM_COLORS[d.colorIdx];

    if (d.layer > 0.88) {
      target.fillStyle = color;
      target.globalAlpha = 0.16 * sparkle;
      target.beginPath();
      target.arc(d.x, d.y, radius * 3.1, 0, TAU);
      target.fill();
    }

    target.fillStyle = color;
    target.globalAlpha = (0.28 + depth * 0.68) * sparkle;
    target.beginPath();
    target.arc(d.x, d.y, radius, 0, TAU);
    target.fill();
  }
  target.globalAlpha = 1;

  if (scene.trail) {
    c.drawImage(scene.trail, 0, 0, W, H);
  }
}

function drawImageRipple(c: Pen, scene: Scene, f: Frame) {
  const art = scene.image ?? scene.art;
  const { time, amount } = f;
  c.drawImage(art, 0, 0, W, H);

  scene.ripples = scene.ripples.filter((r) => time - r.start < 2.25);
  if (!scene.ripples.length) return;

  for (let r = 0; r < scene.ripples.length; r++) {
    const rip = scene.ripples[r];
    const age = time - rip.start;
    if (age < 0) continue;
    const decay = Math.exp(-age * 1.45) * (1 - age / 2.25);
    const lead = age * 430;
    const packetWidth = 104;

    const bands = 14;
    for (let b = 0; b < bands; b++) {
      const u = b / bands;
      const radius = lead - u * packetWidth;
      if (radius < 4) continue;
      const env = Math.sin(u * Math.PI);
      const wave = Math.sin(u * TAU * 2.2);
      const mag = 1 + wave * env * 0.042 * decay * amount;

      c.save();
      c.beginPath();
      c.arc(rip.x, rip.y, radius, 0, TAU);
      c.clip();
      c.translate(rip.x, rip.y);
      c.scale(mag, mag);
      c.translate(-rip.x, -rip.y);
      c.drawImage(art, 0, 0, W, H);
      c.restore();
    }

    for (let ring = 0; ring < 3; ring++) {
      const radius = lead - ring * 30;
      if (radius < 6) continue;
      const ringAlpha = decay * (1 - ring * 0.28) * amount;

      // dark trough shadow
      c.strokeStyle = `rgba(6,12,24,${(0.28 * ringAlpha).toFixed(3)})`;
      c.lineWidth = 4.5;
      c.beginPath();
      c.arc(rip.x, rip.y, Math.max(2, radius - 6), 0, TAU);
      c.stroke();

      // specular crest highlight biased toward upper-left light
      const crestGrad = c.createLinearGradient(
        rip.x - radius,
        rip.y - radius,
        rip.x + radius,
        rip.y + radius
      );
      crestGrad.addColorStop(0, `rgba(255,255,255,${(0.55 * ringAlpha).toFixed(3)})`);
      crestGrad.addColorStop(0.5, `rgba(215,246,255,${(0.2 * ringAlpha).toFixed(3)})`);
      crestGrad.addColorStop(1, `rgba(255,255,255,${(0.32 * ringAlpha).toFixed(3)})`);
      c.strokeStyle = crestGrad;
      c.lineWidth = 2.6;
      c.beginPath();
      c.arc(rip.x, rip.y, radius, 0, TAU);
      c.stroke();

      // delicate chromatic dispersion at the leading crest
      if (ring === 0) {
        c.strokeStyle = `rgba(94,234,212,${(0.34 * ringAlpha).toFixed(3)})`;
        c.lineWidth = 1.4;
        c.beginPath();
        c.arc(rip.x, rip.y, radius + 2.5, 0, TAU);
        c.stroke();

        c.strokeStyle = `rgba(251,146,190,${(0.24 * ringAlpha).toFixed(3)})`;
        c.lineWidth = 1.2;
        c.beginPath();
        c.arc(rip.x, rip.y, Math.max(2, radius - 2.5), 0, TAU);
        c.stroke();
      }
    }
  }
}

function drawInkBloom(c: Pen, scene: Scene, f: Frame) {
  const art = scene.image ?? scene.art;
  const p = smoothstep(f.age / 1.15);
  const q = f.alternate ? p : 1 - p;

  if (scene.paper) c.drawImage(scene.paper, 0, 0, W, H);
  else {
    c.fillStyle = "#efe5cf";
    c.fillRect(0, 0, W, H);
  }

  if (q <= 0.001) {
    c.drawImage(art, 0, 0, W, H);
    return;
  }
  if (q >= 0.999) return;

  const ox = f.origin.x * W;
  const oy = f.origin.y * H;
  const baseRadius = (1 - q) * 1020;

  const buildLobePath = (scaleMul: number) => {
    c.beginPath();
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const theta = (TAU * i) / steps;
      const organic =
        Math.sin(theta * 5 + 0.4) * 34 +
        Math.cos(theta * 9 - 1.1) * 24 +
        Math.sin(theta * 13 + 2.3) * 14 +
        Math.cos(theta * 19 + 0.7) * 9 +
        Math.sin(theta * 29 - 0.5) * 5;
      const r = Math.max(0, (baseRadius + organic * f.amount * (0.4 + 0.6 * Math.sin(q * Math.PI))) * scaleMul);
      const px = ox + Math.cos(theta) * r;
      const py = oy + Math.sin(theta) * r;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
  };

  // wet paper halo slightly outside main pigment boundary
  c.save();
  buildLobePath(1.03);
  c.fillStyle = "rgba(112,94,72,0.12)";
  c.fill();
  c.restore();

  // main organic bloom + satellite capillary droplets
  c.save();
  buildLobePath(1);
  for (let d = 0; d < 12; d++) {
    const a = (TAU * d) / 12 + random(d * 5.3) * 0.42;
    const dist = baseRadius * (0.94 + random(d * 8.7) * 0.24);
    const dr = Math.max(0, (1 - q) * (16 + random(d * 3.1) * 26) * f.amount);
    if (dr > 1.5) {
      c.moveTo(ox + Math.cos(a) * dist + dr, oy + Math.sin(a) * dist);
      c.arc(ox + Math.cos(a) * dist, oy + Math.sin(a) * dist, dr, 0, TAU);
    }
  }
  c.clip();
  c.drawImage(art, 0, 0, W, H);
  c.restore();

  // watercolor edge-darkening pigment fringe
  c.save();
  buildLobePath(1);
  c.strokeStyle = "rgba(38,28,44,0.32)";
  c.lineWidth = 4.2;
  c.stroke();
  c.strokeStyle = "rgba(22,18,28,0.22)";
  c.lineWidth = 1.4;
  c.stroke();
  c.restore();
}

function drawGenie(c: Pen, scene: Scene, f: Frame) {
  const art = scene.image ?? scene.art;
  const p = smoothstep(f.age / 0.95);
  const q = f.alternate ? p : 1 - p;

  const bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#0b0d12");
  bg.addColorStop(1, "#141822");
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);

  if (q <= 0.001) {
    c.drawImage(art, 0, 0, W, H);
    return;
  }

  const targetX = clamp(f.origin.x * W, 90, W - 90);
  const dockWidth = 28;
  const pinch = smoothstep(Math.min(1, q * 1.45));
  const drop = smoothstep(clamp((q - 0.14) / 0.86));

  // soft dock glow target indicator
  const glowAlpha = Math.sin(q * Math.PI) * 0.85 + (q > 0.85 ? (1 - q) * 2 : 0.18);
  const dockGlow = c.createRadialGradient(targetX, H, 4, targetX, H, 130);
  dockGlow.addColorStop(0, `rgba(125,211,252,${(0.45 * glowAlpha).toFixed(3)})`);
  dockGlow.addColorStop(0.5, `rgba(99,102,241,${(0.16 * glowAlpha).toFixed(3)})`);
  dockGlow.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = dockGlow;
  c.fillRect(targetX - 140, H - 90, 280, 90);

  const strips = 160;
  const topY = drop * (H - 8);
  const bottomY = H - 4;
  const currentHeight = Math.max(0, bottomY - topY);

  if (currentHeight > 1) {
    const stripDstH = currentHeight / strips + 0.9;
    const stripSrcH = art.height / strips;

    for (let i = 0; i < strips; i++) {
      const k = i / strips;
      const y = topY + k * currentHeight;
      const yNorm = clamp(y / H);
      // cubic-bezier s-curve funnel envelope
      const funnel = yNorm * yNorm * (3 - 2 * yNorm);
      const blend = pinch * funnel;
      const left = lerp(0, targetX - dockWidth * 0.5, blend);
      const right = lerp(W, targetX + dockWidth * 0.5, blend);
      const width = right - left;
      if (width > 0.5) {
        c.drawImage(art, 0, k * art.height, art.width, stripSrcH, left, y, width, stripDstH);
      }
    }

    // subtle specular compression sheen across the bent window
    c.save();
    c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const y = topY + (i / 40) * currentHeight;
      const yn = clamp(y / H);
      const left = lerp(0, targetX - dockWidth * 0.5, pinch * yn * yn * (3 - 2 * yn));
      if (i === 0) c.moveTo(left, y);
      else c.lineTo(left, y);
    }
    for (let i = 40; i >= 0; i--) {
      const y = topY + (i / 40) * currentHeight;
      const yn = clamp(y / H);
      const right = lerp(W, targetX + dockWidth * 0.5, pinch * yn * yn * (3 - 2 * yn));
      c.lineTo(right, y);
    }
    c.closePath();
    const sheen = c.createLinearGradient(0, topY, W, topY);
    const sheenA = Math.sin(q * Math.PI) * 0.16;
    sheen.addColorStop(0, `rgba(0,0,0,${(sheenA * 1.4).toFixed(3)})`);
    sheen.addColorStop(0.35, `rgba(255,255,255,${sheenA.toFixed(3)})`);
    sheen.addColorStop(0.65, `rgba(255,255,255,${(sheenA * 0.35).toFixed(3)})`);
    sheen.addColorStop(1, `rgba(0,0,0,${(sheenA * 1.4).toFixed(3)})`);
    c.fillStyle = sheen;
    c.fill();
    c.restore();
  }

  // dock pill indicator
  c.fillStyle = `rgba(226,232,240,${(0.35 + glowAlpha * 0.55).toFixed(3)})`;
  c.beginPath();
  c.roundRect(targetX - 26, H - 7, 52, 3.5, 2);
  c.fill();
}

function drawDustDelete(c: Pen, scene: Scene, f: Frame) {
  const art = scene.image ?? scene.art;
  const p = smoothstep(f.age / 1.4);
  const q = f.alternate ? p : 1 - p;

  c.fillStyle = "#0b0c10";
  c.fillRect(0, 0, W, H);

  if (q <= 0.001) {
    c.drawImage(art, 0, 0, W, H);
    return;
  }
  if (q >= 0.999) return;

  const cols = 64;
  const rows = 40;
  const cellW = W / cols;
  const cellH = H / rows;
  const srcW = art.width / cols;
  const srcH = art.height / rows;

  for (let row = 0; row < rows; row++) {
    let spanStart = -1;
    for (let col = 0; col <= cols; col++) {
      let intact = false;
      if (col < cols) {
        const cell = scene.dust[row * cols + col];
        const waveFront = col / cols + Math.sin(row * 0.22) * 0.07 + cell.noise * 0.14;
        const t = clamp((q * 1.55 - waveFront) * 1.75);
        if (t <= 0) {
          intact = true;
        } else if (t < 1) {
          const easeT = t * t;
          const curlX =
            Math.cos(row * 0.18 + cell.phase + t * 3.2) * 48 +
            (cell.seed * 190 - 40);
          const curlY =
            Math.sin(col * 0.15 + cell.phase + t * 2.8) * 42 -
            (95 + cell.seed * 165);
          const px = col * cellW + easeT * curlX * f.amount;
          const py = row * cellH + easeT * curlY * f.amount;
          const size = (1 - t * 0.82) * cellW;

          c.globalAlpha = (1 - t) ** 1.25;
          c.drawImage(art, col * srcW, row * srcH, srcW, srcH, px, py, size + 0.6, size + 0.6);

          // glowing ember edge pixels right at the dissolution front
          if (t < 0.26) {
            const ember = Math.sin((t / 0.26) * Math.PI);
            c.fillStyle = cell.seed > 0.5 ? "#ffd27d" : "#ff7b47";
            c.globalAlpha = ember * 0.85;
            c.fillRect(px, py, size * 0.85, size * 0.85);
          }
        }
      }

      if (intact && spanStart < 0) {
        spanStart = col;
      } else if (!intact && spanStart >= 0) {
        const count = col - spanStart;
        c.globalAlpha = 1;
        c.drawImage(
          art,
          spanStart * srcW,
          row * srcH,
          count * srcW,
          srcH,
          spanStart * cellW,
          row * cellH,
          count * cellW + 0.4,
          cellH + 0.4
        );
        spanStart = -1;
      }
    }
  }
  c.globalAlpha = 1;
}

function drawPagePeel(c: Pen, scene: Scene, f: Frame) {
  const art = scene.image ?? scene.art;
  const p = smoothstep(f.age / 0.95);
  const q = f.alternate ? p : 1 - p;

  let targetX = W - 26;
  let targetY = H - 26;
  if (f.alternate) {
    targetX = lerp(W, -160, q);
    targetY = lerp(H, 110, q);
  } else if (f.pointer.active) {
    targetX = clamp(f.pointer.x * W, 140, W - 18);
    targetY = clamp(f.pointer.y * H, 90, H - 18);
  } else {
    targetX = lerp(-160, W - 16, 1 - q);
    targetY = lerp(110, H - 16, 1 - q);
  }

  scene.peelTargetX = targetX;
  scene.peelTargetY = targetY;
  scene.peelX += (targetX - scene.peelX) * 0.18;
  scene.peelY += (targetY - scene.peelY) * 0.18;

  if (scene.blueprint) c.drawImage(scene.blueprint, 0, 0, W, H);
  else {
    c.fillStyle = "#0b1019";
    c.fillRect(0, 0, W, H);
  }

  const dx = W - scene.peelX;
  const dy = H - scene.peelY;
  const dist = Math.hypot(dx, dy);
  if (dist < 4) {
    c.drawImage(art, 0, 0, W, H);
    return;
  }

  const nx = dx / dist;
  const ny = dy / dist;
  const mx = (W + scene.peelX) * 0.5;
  const my = (H + scene.peelY) * 0.5;
  // fold line equation: nx * x + ny * y = lineC
  const lineC = nx * mx + ny * my;
  const tx = -ny;
  const ty = nx;

  const clipPoly = (keepFront: boolean) => {
    const corners: [number, number][] = [
      [0, 0],
      [W, 0],
      [W, H],
      [0, H],
    ];
    const out: [number, number][] = [];
    for (let i = 0; i < corners.length; i++) {
      const a = corners[i];
      const b = corners[(i + 1) % corners.length];
      const da = nx * a[0] + ny * a[1] - lineC;
      const db = nx * b[0] + ny * b[1] - lineC;
      const aIn = keepFront ? da <= 0 : da >= 0;
      const bIn = keepFront ? db <= 0 : db >= 0;
      if (aIn) out.push(a);
      if (aIn !== bIn) {
        const t = da / (da - db);
        out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]);
      }
    }
    return out;
  };

  const frontPoly = clipPoly(true);
  const backPoly = clipPoly(false);

  // cast drop shadow onto the revealed underlying blueprint surface
  const shadowWidth = clamp(dist * 0.24, 18, 125);
  c.save();
  const castGrad = c.createLinearGradient(
    mx,
    my,
    mx + nx * shadowWidth,
    my + ny * shadowWidth
  );
  castGrad.addColorStop(0, "rgba(0,0,0,0.62)");
  castGrad.addColorStop(0.45, "rgba(0,0,0,0.24)");
  castGrad.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = castGrad;
  c.beginPath();
  c.moveTo(mx - tx * 1200, my - ty * 1200);
  c.lineTo(mx + tx * 1200, my + ty * 1200);
  c.lineTo(mx + tx * 1200 + nx * shadowWidth, my + ty * 1200 + ny * shadowWidth);
  c.lineTo(mx - tx * 1200 + nx * shadowWidth, my - ty * 1200 + ny * shadowWidth);
  c.closePath();
  c.fill();
  c.restore();

  // remaining unpeeled front page
  if (frontPoly.length >= 3) {
    c.save();
    c.beginPath();
    c.moveTo(frontPoly[0][0], frontPoly[0][1]);
    for (let i = 1; i < frontPoly.length; i++) c.lineTo(frontPoly[i][0], frontPoly[i][1]);
    c.closePath();
    c.clip();
    c.drawImage(art, 0, 0, W, H);

    // subtle shadow cast by the lifted curl onto the front page
    const frontShadow = c.createLinearGradient(
      mx,
      my,
      mx - nx * Math.min(85, dist * 0.22),
      my - ny * Math.min(85, dist * 0.22)
    );
    frontShadow.addColorStop(0, "rgba(0,0,0,0.38)");
    frontShadow.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = frontShadow;
    c.fillRect(0, 0, W, H);
    c.restore();
  }

  // reflected curled-back paper flap
  if (backPoly.length >= 3) {
    const reflectPt = ([px, py]: [number, number]): [number, number] => {
      const d = nx * px + ny * py - lineC;
      return [px - 2 * d * nx, py - 2 * d * ny];
    };
    const flapPoly = backPoly.map(reflectPt);

    c.save();
    c.beginPath();
    c.moveTo(flapPoly[0][0], flapPoly[0][1]);
    for (let i = 1; i < flapPoly.length; i++) c.lineTo(flapPoly[i][0], flapPoly[i][1]);
    c.closePath();
    c.clip();

    // matte paper backing
    c.fillStyle = "#e8dfd2";
    c.fillRect(0, 0, W, H);

    // subtle translucent backside reflection of the artwork across the fold line
    c.save();
    c.globalAlpha = 0.16;
    const m11 = 1 - 2 * nx * nx;
    const m12 = -2 * nx * ny;
    const m22 = 1 - 2 * ny * ny;
    c.transform(m11, m12, m12, m22, 2 * lineC * nx, 2 * lineC * ny);
    c.drawImage(art, 0, 0, W, H);
    c.restore();

    // realistic cylindrical paper curl highlight gradient
    const curlDepth = Math.min(dist * 0.55, 190);
    const curlGrad = c.createLinearGradient(
      mx,
      my,
      mx - nx * curlDepth,
      my - ny * curlDepth
    );
    curlGrad.addColorStop(0, "rgba(42,34,30,0.42)");
    curlGrad.addColorStop(0.16, "rgba(255,252,246,0.72)");
    curlGrad.addColorStop(0.38, "rgba(244,236,224,0.28)");
    curlGrad.addColorStop(0.75, "rgba(182,170,156,0.18)");
    curlGrad.addColorStop(1, "rgba(122,110,98,0.24)");
    c.fillStyle = curlGrad;
    c.fillRect(0, 0, W, H);
    c.restore();

    c.strokeStyle = "rgba(255,252,245,0.45)";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(flapPoly[0][0], flapPoly[0][1]);
    for (let i = 1; i < flapPoly.length; i++) c.lineTo(flapPoly[i][0], flapPoly[i][1]);
    c.closePath();
    c.stroke();
  }
}

const FLAP_ALPHABET = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.-";

function drawHalfFlap(
  c: Pen,
  cx: number,
  cy: number,
  w: number,
  h: number,
  r: number,
  glyph: string,
  half: "top" | "bottom",
  scaleY: number,
  shade: number,
  catchLight: number
) {
  const hh = h * 0.5;
  c.save();
  c.translate(cx, cy);
  c.scale(1, Math.max(0.001, scaleY));

  c.beginPath();
  if (half === "top") {
    c.moveTo(-w * 0.5, 0);
    c.lineTo(-w * 0.5, -hh + r);
    c.quadraticCurveTo(-w * 0.5, -hh, -w * 0.5 + r, -hh);
    c.lineTo(w * 0.5 - r, -hh);
    c.quadraticCurveTo(w * 0.5, -hh, w * 0.5, -hh + r);
    c.lineTo(w * 0.5, 0);
  } else {
    c.moveTo(-w * 0.5, 0);
    c.lineTo(w * 0.5, 0);
    c.lineTo(w * 0.5, hh - r);
    c.quadraticCurveTo(w * 0.5, hh, w * 0.5 - r, hh);
    c.lineTo(-w * 0.5 + r, hh);
    c.quadraticCurveTo(-w * 0.5, hh, -w * 0.5, hh - r);
  }
  c.closePath();
  c.clip();

  const grad = c.createLinearGradient(0, half === "top" ? -hh : 0, 0, half === "top" ? 0 : hh);
  if (half === "top") {
    grad.addColorStop(0, "#2c2f36");
    grad.addColorStop(1, "#1e2026");
  } else {
    grad.addColorStop(0, "#1a1c22");
    grad.addColorStop(1, "#252830");
  }
  c.fillStyle = grad;
  c.fillRect(-w * 0.5, half === "top" ? -hh : 0, w, hh);

  c.fillStyle = half === "top" ? "#faf3e4" : "#ebe2cf";
  c.fillText(glyph, 0, 4, w * 0.82);

  if (shade > 0) {
    c.fillStyle = `rgba(0,0,0,${clamp(shade, 0, 0.72).toFixed(3)})`;
    c.fillRect(-w * 0.5, half === "top" ? -hh : 0, w, hh);
  }
  if (catchLight > 0) {
    c.fillStyle = `rgba(255,250,240,${clamp(catchLight, 0, 0.28).toFixed(3)})`;
    c.fillRect(-w * 0.5, half === "top" ? -hh : 0, w, hh);
  }
  c.restore();
}

function drawFlapBoard(c: Pen, scene: Scene, f: Frame) {
  const letters = Array.from(f.text.trim().toUpperCase() || "STUDIO").slice(0, 9);
  const count = letters.length;
  const tileSlot = Math.min(104, 720 / count);
  const tileW = tileSlot * 0.88;
  const tileH = tileSlot * 1.24;
  const cy = H * 0.5;

  const bg = c.createRadialGradient(W * 0.5, 90, 30, W * 0.5, H * 0.5, 480);
  bg.addColorStop(0, "#1d2028");
  bg.addColorStop(1, "#0b0c10");
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);

  const boardW = count * tileSlot + 34;
  const boardH = tileH + 40;
  c.fillStyle = "#111216";
  c.beginPath();
  c.roundRect((W - boardW) * 0.5, cy - boardH * 0.5, boardW, boardH, 16);
  c.fill();
  c.strokeStyle = "rgba(255,255,255,0.06)";
  c.lineWidth = 1;
  c.stroke();

  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `600 ${Math.round(tileW * 0.92)}px ui-monospace, SFMono-Regular, monospace`;

  const flipsPerCol = 6;
  const flipDuration = 0.145;

  const prevLetters = Array.from(scene.prevText.trim().toUpperCase() || "STUDIO").slice(0, 9);

  for (let i = 0; i < count; i++) {
    const cx = W * 0.5 + (i - (count - 1) * 0.5) * tileSlot;
    const targetChar = letters[i];
    const startChar = prevLetters[i] ?? " ";

    // recessed dark housing frame
    c.fillStyle = "#08090c";
    c.beginPath();
    c.roundRect(cx - tileW * 0.5 - 3, cy - tileH * 0.5 - 3, tileW + 6, tileH + 6, 9);
    c.fill();

    const localAge = f.age - i * 0.085;
    const totalFlipsTime = flipsPerCol * flipDuration;

    let currentChar = targetChar;
    let nextChar = targetChar;
    let phase = 1;

    if (localAge <= 0) {
      currentChar = startChar;
      nextChar = startChar;
      phase = 1;
    } else if (localAge < totalFlipsTime) {
      const stepFloat = localAge / flipDuration;
      const step = Math.floor(stepFloat);
      phase = stepFloat - step;
      const charAt = (s: number) => {
        if (s <= 0) return startChar;
        if (s >= flipsPerCol) return targetChar;
        const idx = Math.floor(random(i * 17.3 + s * 5.9 + scene.boardStart * 2.1) * 26) + 1;
        return FLAP_ALPHABET[idx];
      };
      currentChar = charAt(step);
      nextChar = charAt(step + 1);
    }

    const r = 7;
    // static upper half shows incoming letter; static lower half shows outgoing letter
    drawHalfFlap(c, cx, cy, tileW, tileH, r, nextChar, "top", 1, 0, 0);
    drawHalfFlap(
      c,
      cx,
      cy,
      tileW,
      tileH,
      r,
      currentChar,
      "bottom",
      1,
      phase >= 0.5 ? (1 - (phase - 0.5) * 2) * 0.42 : 0,
      0
    );

    if (phase < 0.5) {
      // top half folding downward (scaleY 1 -> 0 with darkening shadow)
      const fold = Math.cos(phase * Math.PI);
      drawHalfFlap(c, cx, cy, tileW, tileH, r, currentChar, "top", fold, (phase * 2) * 0.58, 0);
    } else if (phase < 1) {
      // bottom half unfolding downward (scaleY 0 -> 1 with specular catch-light)
      const unfold = -Math.cos(phase * Math.PI);
      const sheen = (1 - (phase - 0.5) * 2) * 0.24;
      drawHalfFlap(c, cx, cy, tileW, tileH, r, nextChar, "bottom", unfold, 0, sheen);
    }

    // crisp horizontal split seam
    c.fillStyle = "#060709";
    c.fillRect(cx - tileW * 0.5 - 2, cy - 1.5, tileW + 4, 3);

    // left and right metallic hinge pins
    for (const side of [-1, 1]) {
      const hx = cx + side * (tileW * 0.5 - 1);
      const pin = c.createLinearGradient(hx, cy - 6, hx, cy + 6);
      pin.addColorStop(0, "#5c6270");
      pin.addColorStop(0.5, "#2b2e36");
      pin.addColorStop(1, "#121318");
      c.fillStyle = pin;
      c.beginPath();
      c.roundRect(hx - 2.4, cy - 5.5, 4.8, 11, 1.5);
      c.fill();
    }
  }
}

export function drawScene(c: Pen, scene: Scene, f: Frame) {
  c.save();
  c.scale(c.canvas.width / W, c.canvas.height / H);
  c.fillStyle = "#101114";
  c.fillRect(0, 0, W, H);

  if (f.effect === "dot-globe") drawDotGlobe(c, scene, f);
  else if (f.effect === "halftone-globe") drawHalftoneGlobe(c, scene, f);
  else if (f.effect === "magnetic-dots") drawMagneticDots(c, scene, f);
  else if (f.effect === "dot-swarm") drawDotSwarm(c, scene, f);
  else if (f.effect === "image-ripple") drawImageRipple(c, scene, f);
  else if (f.effect === "ink-bloom") drawInkBloom(c, scene, f);
  else if (f.effect === "genie") drawGenie(c, scene, f);
  else if (f.effect === "dust-delete") drawDustDelete(c, scene, f);
  else if (f.effect === "page-peel") drawPagePeel(c, scene, f);
  else drawFlapBoard(c, scene, f);

  c.restore();
}
