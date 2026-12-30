import fs from "node:fs";
import path from "node:path";
import { classifyIconScenario } from "../lib/icon-classifier.js";

const rootDir = path.resolve(import.meta.dirname, "..");
const outDir = path.join(rootDir, "public", "icons-data");
const chunksDir = path.join(outDir, "chunks");
const scenariosDir = path.join(outDir, "scenarios");

const CHUNK_SIZE = 144;

const PACK_ORDER = [
  "lucide",
  "tabler",
  "ph",
  "mingcute",
  "ri",
  "heroicons",
  "simple-icons",
];

const SCENARIO_ORDER = [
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

const PACK_FILTERS = {
  lucide: () => true,
  tabler: () => true,
  // keep regular and duotone weights to avoid repeating every icon six times
  ph: (name) =>
    !name.endsWith("-bold") &&
    !name.endsWith("-fill") &&
    !name.endsWith("-light") &&
    !name.endsWith("-thin"),
  mingcute: () => true,
  ri: () => true,
  // keep 24px outline and solid variants, skip 16px and 20px duplicates
  heroicons: (name) => !name.endsWith("-16-solid") && !name.endsWith("-20-solid"),
  "simple-icons": () => true,
};

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(chunksDir, { recursive: true });
fs.mkdirSync(scenariosDir, { recursive: true });

const dims = [];
const buckets = new Map();

for (let packIndex = 0; packIndex < PACK_ORDER.length; packIndex++) {
  const pack = PACK_ORDER[packIndex];
  const filter = PACK_FILTERS[pack];
  const pkgPath = path.join(
    rootDir,
    "node_modules",
    "@iconify-json",
    pack,
    "icons.json",
  );
  const raw = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  const width = raw.width ?? 24;
  const height = raw.height ?? 24;
  dims.push([width, height]);

  const names = Object.keys(raw.icons).filter(filter);
  for (const name of names) {
    const entry = raw.icons[name];
    if (!entry?.body) continue;
    if (name.includes("\n")) {
      throw new Error(`Icon name contains newline: ${pack}:${name}`);
    }
    const scenario = classifyIconScenario(pack, name);
    let list = buckets.get(scenario);
    if (!list) {
      list = [];
      buckets.set(scenario, list);
    }
    list.push([packIndex, name, entry.body]);
  }
}

const orderedScenarios = [
  ...SCENARIO_ORDER.filter((s) => buckets.has(s)),
  ...Array.from(buckets.keys()).filter((s) => !SCENARIO_ORDER.includes(s)),
];

const manifest = { total: 0, chunkSize: CHUNK_SIZE, counts: {} };
const indexScenarios = [];
let totalChunks = 0;

for (const scenario of orderedScenarios) {
  const items = buckets.get(scenario);
  // sort by icon name first so matching icons across libraries sit side-by-side
  items.sort((a, b) => a[1].localeCompare(b[1]) || a[0] - b[0]);

  let packCodes = "";
  const names = new Array(items.length);

  for (let i = 0; i < items.length; i++) {
    packCodes += items[i][0].toString(36);
    names[i] = items[i][1];
  }

  indexScenarios.push([scenario, packCodes, names.join("\n")]);

  const chunkCount = Math.ceil(items.length / CHUNK_SIZE);
  for (let chunkIdx = 0; chunkIdx < chunkCount; chunkIdx++) {
    const start = chunkIdx * CHUNK_SIZE;
    const end = Math.min(start + CHUNK_SIZE, items.length);
    const bodies = new Array(end - start);
    for (let i = start; i < end; i++) {
      bodies[i - start] = items[i][2];
    }
    const chunkPath = path.join(chunksDir, `${scenario}-${chunkIdx}.json`);
    fs.writeFileSync(chunkPath, JSON.stringify(bodies));
    totalChunks++;
  }

  manifest.counts[scenario] = items.length;
  manifest.total += items.length;
  console.log(`${scenario}: ${items.length} icons (${chunkCount} chunks)`);
}

const indexPayload = {
  packs: PACK_ORDER,
  dims,
  chunkSize: CHUNK_SIZE,
  scenarios: indexScenarios,
};

const indexPath = path.join(outDir, "index.json");
fs.writeFileSync(indexPath, JSON.stringify(indexPayload));
const indexKb = Math.round(fs.statSync(indexPath).size / 1024);

fs.writeFileSync(
  path.join(scenariosDir, "manifest.json"),
  JSON.stringify(manifest, null, 2),
);

console.log(
  `total: ${manifest.total} icons, ${totalChunks} chunks, index.json: ${indexKb} KB`,
);
