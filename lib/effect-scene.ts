export type EffectKind = "dot-globe" | "halftone-globe" | "magnetic-dots" | "dot-swarm"
  | "image-ripple" | "ink-bloom" | "genie" | "dust-delete" | "page-peel" | "flap-board";

type Point = { x: number; y: number };
type Frame = {
  effect: EffectKind;
  time: number;
  progress: number;
  alternate: boolean;
  amount: number;
  pointer: Point & { active: boolean };
  origin: Point;
  text: string;
};

const tau = Math.PI * 2;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => v * v * (3 - 2 * v);
const random = (i: number) => {
  const v = Math.sin(93.57 * i + 12.304) * 35712.68;
  return v - Math.floor(v);
};

const land: [number, number][][] = [
  [[-169,66],[-151,71],[-136,69],[-126,72],[-97,73],[-82,70],[-67,59],[-59,53],[-68,45],[-80,32],[-81,25],[-89,30],[-97,26],[-97,20],[-87,21],[-85,14],[-78,9],[-84,8],[-106,21],[-117,32],[-126,49],[-134,58],[-149,61],[-166,55]],
  [[-81,9],[-70,12],[-61,9],[-48,0],[-35,-6],[-40,-20],[-53,-32],[-65,-46],[-67,-55],[-75,-51],[-72,-30],[-76,-13],[-82,-5]],
  [[-73,78],[-36,84],[-18,77],[-25,69],[-45,59],[-54,67]],
  [[-17,15],[-10,31],[10,37],[32,31],[44,12],[51,12],[43,-1],[40,-17],[32,-30],[19,-35],[11,-18],[9,3],[-5,4]],
  [[-10,36],[-9,44],[1,43],[0,50],[19,55],[7,58],[24,71],[43,68],[48,60],[70,72],[100,77],[146,70],[173,66],[161,57],[142,54],[135,43],[121,39],[122,31],[113,22],[106,18],[108,10],[101,4],[97,18],[88,22],[78,7],[67,24],[56,27],[52,17],[43,13],[36,31],[26,40],[23,35],[15,44],[10,45],[5,42]],
  [[112,-22],[128,-12],[137,-16],[144,-10],[154,-27],[148,-39],[131,-32],[116,-35]],
  [[96,5],[107,-3],[119,-8],[138,-5],[151,-10],[129,-10],[110,-8]],
  [[130,31],[141,42],[145,45],[141,36]],
  [[-8,50],[-2,59],[2,52]],
  [[44,-12],[50,-14],[46,-26],[43,-21]],
  [[166,-47],[179,-35],[176,-42]],
];

function onLand(x: number, y: number) {
  return y < -71 || land.some((polygon) => {
    let inside = false;
    let [a, b] = polygon[polygon.length - 1];
    for (const [c, d] of polygon) {
      if ((b > y) !== (d > y) && x < a + (c - a) * (y - b) / (d - b)) inside = !inside;
      a = c;
      b = d;
    }
    return inside;
  });
}

export function makeScene(effect: EffectKind) {
  const sphere = Array.from({ length: effect.endsWith("globe") ? 3900 : 0 }, (_, index) => {
    const y = 1 - (index + 0.5) / 1950;
    const radius = Math.sqrt(1 - y * y);
    const angle = index * 2.39996323;
    const x = radius * Math.sin(angle);
    const z = radius * Math.cos(angle);
    const field = onLand(Math.atan2(x, z) * 360 / tau, -Math.asin(y) * 360 / tau);
    return { x, y, z, field };
  });
  const dots = Array.from({ length: effect === "magnetic-dots" || effect === "dot-swarm" ? 1120 : 0 }, (_, index) => ({
    x: index % 40 * 20 + 10, y: Math.floor(index / 40) * 20 - 20,
    vx: 0, vy: 0, phase: random(index) * tau, orbit: Math.sqrt(random(index + 50)),
  }));
  const art = document.createElement("canvas");
  if (sphere.length || dots.length || effect === "flap-board") return { sphere, dots, art, image: null as HTMLImageElement | null, rotation: 0, lastTime: -1 };
  art.width = 1440;
  art.height = 900;
  const pen = art.getContext("2d")!;
  pen.scale(1.8, 1.8);
  const sky = pen.createLinearGradient(0, 0, 0, 500);
  sky.addColorStop(0, "#231945");
  sky.addColorStop(0.38, "#cf596b");
  sky.addColorStop(0.68, "#fbb478");
  sky.addColorStop(1, "#381748");
  pen.fillStyle = sky;
  pen.fillRect(0, 0, 800, 500);
  pen.fillStyle = "#ffedc0";
  pen.beginPath();
  pen.arc(487, 241, 99, 0, tau);
  pen.fill();
  for (let k = 0; k < 5; k++) {
    pen.fillStyle = ["#b2505b", "#853b57", "#522b52", "#342046", "#19152f"][k];
    pen.beginPath();
    pen.moveTo(0, 500);
    for (let x = 0; x <= 800; x += 2) {
      const y = 262 + k * 45 + Math.sin(x / 122 + k) * 38 + Math.cos(x / 48 + k * 2) * 15;
      pen.lineTo(x, y + Math.sin(x / 12) * 3 + random(k * 11 + x) * 2);
    }
    pen.lineTo(800, 500);
    pen.fill();
  }
  return { sphere, dots, art, image: null as HTMLImageElement | null, rotation: 0, lastTime: -1 };
}

type Scene = ReturnType<typeof makeScene>;
type Pen = CanvasRenderingContext2D;

function drawGlobe(c: Pen, scene: Scene, f: Frame) {
  const { pointer, amount, effect, progress } = f;
  const target = pointer.active ? (pointer.x - 0.5) * 3 : 0;
  scene.rotation += (target - scene.rotation) * 0.09;
  const angle = 0.42 + f.time * 0.24 + scene.rotation + (f.alternate ? ease(progress) : 1 - ease(progress)) * 1.8;
  const phi = Math.sin(angle), psi = Math.cos(angle);
  const scale = 196 + 14 * amount * Math.sin(progress * Math.PI);
  const half = effect === "halftone-globe";
  c.save();
  c.translate(400, 250);
  c.rotate(-0.31);
  for (const dot of scene.sphere) {
    const z = dot.x * phi + dot.z * psi;
    if (z < 0) continue;
    const x = dot.x * psi - dot.z * phi;
    const light = clamp((z - x * 0.6 - dot.y * 0.8 + 0.55) / 2.1);
    const r = half ? 0.65 + light ** 2 * 4.1 : (dot.field ? 3.05 : 0.82) * (0.65 + 0.45 * z);
    c.fillStyle = half ? "#ff9756" : dot.field ? "#b5faf2" : "#588496";
    c.globalAlpha = 0.24 + 0.76 * light;
    c.beginPath();
    c.arc(x * scale, dot.y * scale, r, 0, tau);
    c.fill();
  }
  c.restore();
}

function drawDots(c: Pen, scene: Scene, f: Frame) {
  const swarm = f.effect === "dot-swarm";
  const dt = scene.lastTime < 0 ? 1 : Math.min((f.time - scene.lastTime) * 60, 2.4);
  const x = f.pointer.active ? f.pointer.x * 800 : 400 + Math.sin(f.time) * 92;
  const y = f.pointer.active ? f.pointer.y * 500 : 250 + Math.sin(f.time * 1.4) * 44;
  scene.dots.forEach((dot, i) => {
    const a = dot.phase + f.time * (0.22 + dot.orbit / 2);
    const ox = swarm ? 400 + 300 * dot.orbit * Math.cos(a) : i % 40 * 20 + 10;
    const oy = swarm ? 250 + 177 * dot.orbit * Math.sin(a + Math.cos(a * 3 + f.time) * 0.32) : Math.floor(i / 40) * 20 - 20;
    const distance = Math.hypot(ox - x, oy - y);
    const pull = Math.exp(-(distance ** 2) / 11300) * f.amount;
    const pulse = (1 - f.progress) * Math.exp(-Math.abs(distance - 455 * f.progress) / 52);
    const strength = pull * 0.55 - pulse * 0.6;
    const tx = ox + (x - ox) * strength, ty = oy + (y - oy) * strength;
    if (scene.lastTime < 0) { dot.x = tx; dot.y = ty; }
    dot.vx = (dot.vx + (tx - dot.x) * 0.076 * dt) * (0.83 ** dt);
    dot.vy = (dot.vy + (ty - dot.y) * 0.076 * dt) * (0.83 ** dt);
    dot.x += dot.vx * dt;
    dot.y += dot.vy * dt;
    c.fillStyle = pulse + pull > 0.35 ? "#ff7843" : swarm ? "#bdb9ff" : "#9ec8eb";
    c.beginPath();
    c.arc(dot.x, dot.y, 1.5 + 2.3 * (pulse + pull) + dot.orbit, 0, tau);
    c.fill();
  });
  scene.lastTime = f.time;
}

function drawBoard(c: Pen, f: Frame) {
  const letters = Array.from(f.text.trim().toUpperCase() || "STUDIO").slice(0, 9);
  const width = Math.min(108, 718 / letters.length);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `600 ${width * 0.91}px ui-monospace, monospace`;
  for (const [i, letter] of letters.entries()) {
    const x = 400 + (i - (letters.length - 1) / 2) * width;
    const p = clamp(f.progress * 2 - i * 0.11);
    const glyph = p < 1 ? String.fromCharCode(65 + Math.floor(26 * random(i + Math.floor(p * 12)))) : letter;
    c.fillStyle = "#25262a";
    c.beginPath();
    c.roundRect(x - width * 0.46, 250 - width * 0.62, width * 0.92, width * 1.24, 7);
    c.fill();
    c.save();
    c.translate(x, 250);
    c.scale(1, 1 - 0.78 * Math.sin((p * 10 % 1) * Math.PI));
    c.fillStyle = "#f7eedb";
    c.fillText(glyph, 0, 5, width * 0.84);
    c.restore();
    c.fillStyle = "#0f1012";
    c.fillRect(x - width / 2, 248, width, 4);
  }
}

function drawArtwork(c: Pen, scene: Scene, f: Frame) {
  const art = scene.image ?? scene.art;
  const x = f.origin.x * 800, y = f.origin.y * 500;
  const p = ease(f.progress);
  const q = f.alternate ? p : 1 - p;
  const show = () => c.drawImage(art, 0, 0, 800, 500);
  if (q === 0 && f.effect !== "image-ripple" && f.effect !== "page-peel") { show(); return; }
  if (f.effect === "genie") {
    for (let i = 0; i < 125; i++) {
      const k = i / 125;
      const scale = 1 - q * (0.15 + 0.85 * k) ** 2;
      const w = 800 * scale * (1 - q ** 3);
      const top = 500 * (k + (1 - k) * q ** 1.65);
      if (w > 0) c.drawImage(art, 0, k * art.height, art.width, art.height / 125, (800 - w) * f.origin.x, top, w, 4.4);
    }
  } else if (f.effect === "dust-delete") {
    for (let row = 0; row < 40; row++) {
      for (let col = 0; col < 64; col++) {
        const seed = random(row * 64 + col);
        const t = clamp(q * 1.8 - col / 96 - seed * 0.12);
        if (t === 1) continue;
        c.globalAlpha = 1 - t;
        c.drawImage(art, art.width * col / 64, art.height * row / 40, art.width / 64, art.height / 40,
          col * 12.5 + t * t * (360 * seed - 160) * f.amount, row * 12.5 - (seed + 0.3) * t * 235, 13 - 10 * t, 13 - 10 * t);
      }
    }
  } else if (f.effect === "page-peel") {
    const edge = 910 - q * 1140 - (f.pointer.active && !f.alternate ? 193 * f.pointer.x : 0);
    c.save();
    c.beginPath();
    c.moveTo(0, 0); c.lineTo(edge, 0); c.lineTo(edge + 175, 500); c.lineTo(0, 500); c.clip();
    show();
    c.restore();
    const fold = c.createLinearGradient(edge - 145, 48, edge, 0);
    fold.addColorStop(0, "#28222c00"); fold.addColorStop(0.5, "#170d2650");
    fold.addColorStop(0.51, "#ffebdc"); fold.addColorStop(1, "#a6938c");
    c.fillStyle = fold;
    c.beginPath();
    c.moveTo(edge - 155, 0); c.lineTo(edge, 0); c.lineTo(edge + 175, 500); c.lineTo(edge + 20, 500); c.fill();
  } else if (f.effect === "ink-bloom") {
    c.fillStyle = "#f2e6cd"; c.fillRect(0, 0, 800, 500);
    c.beginPath();
    for (let i = 0; i < 140; i++) {
      const theta = tau * i / 140;
      const radius = (1 - q) * (1060 + f.amount * (28 * Math.sin(theta * 7) + 22 * Math.cos(theta * 11) + 32 * random(i)));
      c.lineTo(x + radius * Math.cos(theta), y + radius * Math.sin(theta));
    }
    c.closePath(); c.clip(); show();
  } else {
    show();
    if (p === 1) return;
    for (let i = 0; i < 30; i++) {
      const radius = (f.progress * 1010) - i * 5;
      if (radius < 0) break;
      const scale = 1 + Math.sin(i * 0.42) * 0.09 * Math.sin(i * Math.PI / 30) * (1 - p) * f.amount;
      c.save();
      c.beginPath(); c.arc(x, y, radius, 0, tau); c.clip();
      c.translate(x, y); c.scale(scale, scale); c.translate(-x, -y);
      show();
      c.restore();
    }
  }
}

export function drawScene(c: Pen, scene: Scene, f: Frame) {
  c.save();
  c.scale(c.canvas.width / 800, c.canvas.height / 500);
  c.fillStyle = "#101114";
  c.fillRect(0, 0, 800, 500);
  if (f.effect.endsWith("globe")) drawGlobe(c, scene, f);
  else if (f.effect === "magnetic-dots" || f.effect === "dot-swarm") drawDots(c, scene, f);
  else if (f.effect === "flap-board") drawBoard(c, f);
  else drawArtwork(c, scene, f);
  c.restore();
}
