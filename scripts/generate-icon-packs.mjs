import fs from "node:fs";
import path from "node:path";
import { classifyIconScenario } from "../lib/icon-classifier.js";

const rootDir = path.resolve(import.meta.dirname, "..");
const outDir = path.join(rootDir, "public", "icons-data");
const scenariosDir = path.join(outDir, "scenarios");

const PACK_ORDER = [
  "lucide",
  "tabler",
  "ph",
  "mingcute",
  "ri",
  "heroicons",
  "simple-icons",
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

// Clean old pack-by-pack JSONs and regenerate unified scenario JSONs
fs.rmSync(outDir, { recursive: true, force: true });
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
    const scenario = classifyIconScenario(pack, name);
    let list = buckets.get(scenario);
    if (!list) {
      list = [];
      buckets.set(scenario, list);
    }
    list.push([packIndex, name, entry.body]);
  }
}

const manifest = { total: 0, counts: {} };

for (const [scenario, items] of buckets.entries()) {
  // Sort by icon name first so matching icons across libraries sit side-by-side
  items.sort((a, b) => a[1].localeCompare(b[1]) || a[0] - b[0]);

  const payload = {
    packs: PACK_ORDER,
    dims,
    items,
  };
  const outPath = path.join(scenariosDir, `${scenario}.json`);
  fs.writeFileSync(outPath, JSON.stringify(payload));
  manifest.counts[scenario] = items.length;
  manifest.total += items.length;
  const kb = Math.round(fs.statSync(outPath).size / 1024);
  console.log(`${scenario}: ${items.length} icons (${kb} KB)`);
}

fs.writeFileSync(
  path.join(scenariosDir, "manifest.json"),
  JSON.stringify(manifest, null, 2),
);
console.log(`total: ${manifest.total} icons across ${buckets.size} scenarios`);
