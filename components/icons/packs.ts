export type IconPackId =
  | "lucide"
  | "tabler"
  | "ph"
  | "mingcute"
  | "ri"
  | "heroicons"
  | "simple-icons";

export interface IconPackMeta {
  id: IconPackId;
  name: string;
  zhName: string;
  count: number;
  license: string;
  packageName: string;
  supportsStroke: boolean;
  url: string;
}

export interface IconPackData {
  width: number;
  height: number;
  icons: Record<string, string>;
}

export type PackCopyFormat = "jsx" | "import" | "svg" | "name";

export interface IconStyleOptions {
  color?: string;
  rotate?: number;
  flipH?: boolean;
  flipV?: boolean;
}

export const ICON_PACKS: readonly IconPackMeta[] = [
  {
    id: "lucide",
    name: "Lucide",
    zhName: "Lucide",
    count: 2298,
    license: "ISC",
    packageName: "lucide-react",
    supportsStroke: true,
    url: "https://lucide.dev",
  },
  {
    id: "tabler",
    name: "Tabler",
    zhName: "Tabler",
    count: 7077,
    license: "MIT",
    packageName: "@tabler/icons-react",
    supportsStroke: true,
    url: "https://tabler.io/icons",
  },
  {
    id: "ph",
    name: "Phosphor",
    zhName: "Phosphor",
    count: 3053,
    license: "MIT",
    packageName: "@phosphor-icons/react",
    supportsStroke: false,
    url: "https://phosphoricons.com",
  },
  {
    id: "mingcute",
    name: "MingCute",
    zhName: "MingCute",
    count: 4542,
    license: "Apache-2.0",
    packageName: "@iconify/react",
    supportsStroke: false,
    url: "https://www.mingcute.com",
  },
  {
    id: "ri",
    name: "Remix",
    zhName: "Remix",
    count: 3229,
    license: "Apache-2.0",
    packageName: "@remixicon/react",
    supportsStroke: false,
    url: "https://remixicon.com",
  },
  {
    id: "heroicons",
    name: "Heroicons",
    zhName: "Heroicons",
    count: 648,
    license: "MIT",
    packageName: "@heroicons/react",
    supportsStroke: true,
    url: "https://heroicons.com",
  },
  {
    id: "simple-icons",
    name: "Simple Icons",
    zhName: "品牌图标",
    count: 3751,
    license: "CC0-1.0",
    packageName: "@icons-pack/react-simple-icons",
    supportsStroke: false,
    url: "https://simpleicons.org",
  },
];

export const TOTAL_PACK_ICONS = ICON_PACKS.reduce(
  (sum, pack) => sum + pack.count,
  0,
);

const PACK_ID_SET = new Set<string>(ICON_PACKS.map((p) => p.id));

export function isIconPack(value: string): value is IconPackId {
  return PACK_ID_SET.has(value);
}

export function getIconPackMeta(id: IconPackId): IconPackMeta {
  return ICON_PACKS.find((p) => p.id === id) ?? ICON_PACKS[0];
}

const packCache = new Map<IconPackId, IconPackData>();
const packPromises = new Map<IconPackId, Promise<IconPackData>>();

export function getCachedIconPack(pack: IconPackId): IconPackData | undefined {
  return packCache.get(pack);
}

export function loadIconPack(pack: IconPackId): Promise<IconPackData> {
  const cached = packCache.get(pack);
  if (cached) return Promise.resolve(cached);

  const existing = packPromises.get(pack);
  if (existing) return existing;

  const promise = fetch(`/icons-data/${pack}.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`Failed to load icon pack: ${pack}`);
      return res.json() as Promise<IconPackData>;
    })
    .then((data) => {
      packCache.set(pack, data);
      packPromises.delete(pack);
      return data;
    })
    .catch((err) => {
      packPromises.delete(pack);
      throw err;
    });

  packPromises.set(pack, promise);
  return promise;
}

const SIZE_CLASS_MAP: Record<number, string> = {
  16: "size-4",
  18: "size-4.5",
  20: "size-5",
  22: "size-5.5",
  24: "size-6",
  26: "size-6.5",
  28: "size-7",
  30: "size-7.5",
  32: "size-8",
};

function toPascalCase(slug: string): string {
  return slug
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

export function toPackComponentName(pack: IconPackId, name: string): string {
  switch (pack) {
    case "lucide":
      return toPascalCase(name);
    case "tabler":
      return `Icon${toPascalCase(name)}`;
    case "ph": {
      const base = name.endsWith("-duotone") ? name.slice(0, -8) : name;
      return toPascalCase(base);
    }
    case "ri":
      return `Ri${toPascalCase(name)}`;
    case "heroicons": {
      const base = name.endsWith("-solid") ? name.slice(0, -6) : name;
      return `${toPascalCase(base)}Icon`;
    }
    case "simple-icons":
      return `Si${toPascalCase(name)}`;
    case "mingcute":
      return `mingcute:${name}`;
  }
}

export function applyStrokeWidth(body: string, strokeWidth: number): string {
  if (!body.includes('stroke-width="')) return body;
  return body.replace(/stroke-width="[^"]*"/g, `stroke-width="${strokeWidth}"`);
}

export function hasAdjustableStroke(body: string): boolean {
  return body.includes('stroke-width="');
}

function buildSvgTransform(
  width: number,
  height: number,
  options?: IconStyleOptions,
): string | null {
  if (!options) return null;
  const parts: string[] = [];
  const cx = width / 2;
  const cy = height / 2;
  if (options.rotate && options.rotate % 360 !== 0) {
    parts.push(`rotate(${options.rotate} ${cx} ${cy})`);
  }
  if (options.flipH || options.flipV) {
    const sx = options.flipH ? -1 : 1;
    const sy = options.flipV ? -1 : 1;
    parts.push(`translate(${cx} ${cy}) scale(${sx} ${sy}) translate(${-cx} ${-cy})`);
  }
  return parts.length > 0 ? parts.join(" ") : null;
}

function buildCssTransform(options?: IconStyleOptions): string | null {
  if (!options) return null;
  const parts: string[] = [];
  if (options.rotate && options.rotate % 360 !== 0) {
    parts.push(`rotate(${options.rotate}deg)`);
  }
  if (options.flipH) parts.push("scaleX(-1)");
  if (options.flipV) parts.push("scaleY(-1)");
  return parts.length > 0 ? parts.join(" ") : null;
}

export function buildRawSvg(
  body: string,
  width: number,
  height: number,
  size: number,
  strokeWidth: number,
  options?: IconStyleOptions,
): string {
  const resolvedBody = applyStrokeWidth(body, strokeWidth);
  const colorAttr =
    options?.color && options.color !== "currentColor"
      ? ` color="${options.color}"`
      : "";
  const transform = buildSvgTransform(width, height, options);
  const inner = transform
    ? `<g transform="${transform}">${resolvedBody}</g>`
    : resolvedBody;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${width} ${height}"${colorAttr}>${inner}</svg>`;
}

export function formatPackIconSnippet(
  pack: IconPackId,
  name: string,
  body: string,
  width: number,
  height: number,
  format: PackCopyFormat,
  size: number,
  strokeWidth: number,
  options?: IconStyleOptions,
): string {
  const comp = toPackComponentName(pack, name);
  const sizeClass = SIZE_CLASS_MAP[size] ?? `size-[${size}px]`;

  if (format === "name") {
    return pack === "mingcute" ? `mingcute:${name}` : comp;
  }

  if (format === "svg") {
    return buildRawSvg(body, width, height, size, strokeWidth, options);
  }

  if (format === "import") {
    switch (pack) {
      case "lucide":
        return `import { ${comp} } from "lucide-react"`;
      case "tabler":
        return `import { ${comp} } from "@tabler/icons-react"`;
      case "ph":
        return `import { ${comp} } from "@phosphor-icons/react"`;
      case "ri":
        return `import { ${comp} } from "@remixicon/react"`;
      case "heroicons": {
        const variant = name.endsWith("-solid") ? "solid" : "outline";
        return `import { ${comp} } from "@heroicons/react/24/${variant}"`;
      }
      case "simple-icons":
        return `import { ${comp} } from "@icons-pack/react-simple-icons"`;
      case "mingcute":
        return `import { Icon } from "@iconify/react"`;
    }
  }

  // jsx format
  const styleEntries: string[] = [];
  if (options?.color && options.color !== "currentColor") {
    styleEntries.push(`color: "${options.color}"`);
  }
  const cssTransform = buildCssTransform(options);
  if (cssTransform) {
    styleEntries.push(`transform: "${cssTransform}"`);
  }
  const styleAttr =
    styleEntries.length > 0 ? ` style={{ ${styleEntries.join(", ")} }}` : "";

  if (pack === "mingcute") {
    return `<Icon icon="mingcute:${name}" className="${sizeClass}"${styleAttr} />`;
  }
  if (pack === "ph" && name.endsWith("-duotone")) {
    return `<${comp} className="${sizeClass}" weight="duotone"${styleAttr} />`;
  }
  if (pack === "tabler" && hasAdjustableStroke(body) && strokeWidth !== 2) {
    return `<${comp} className="${sizeClass}" stroke={${strokeWidth}}${styleAttr} />`;
  }
  if (pack === "lucide" && strokeWidth !== 2) {
    return `<${comp} className="${sizeClass}" strokeWidth={${strokeWidth}}${styleAttr} />`;
  }
  return `<${comp} className="${sizeClass}"${styleAttr} />`;
}
