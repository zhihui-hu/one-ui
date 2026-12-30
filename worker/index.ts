import {
  getIconPackMeta,
  isIconPack,
  type IconPackId,
} from "@/components/icons/packs";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  isLocale,
  matchLocale,
  splitLocale,
  type Locale,
} from "@/lib/i18n/config";
import { SITE_NAME } from "@/lib/site";
import { cached } from "@/lib/traffic/cache";
import { cloudflareStats } from "@/lib/traffic/cloudflare";
import { missingSettings, trafficConfig } from "@/lib/traffic/config";
import { gaStats } from "@/lib/traffic/ga";
import { bingStats, gscStats } from "@/lib/traffic/search";
import {
  DEFAULT_RANGE,
  isTrafficRange,
  isTrafficSource,
  type TrafficSource,
} from "@/lib/traffic/types";

interface AssetsFetcher {
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
}

interface WorkerEnv {
  ASSETS: AssetsFetcher;
  [key: string]: unknown;
}

interface HTMLRewriterElement {
  setInnerContent(content: string): void;
  setAttribute(name: string, value: string): void;
}

interface HTMLRewriterInstance {
  on(
    selector: string,
    handler: { element(el: HTMLRewriterElement): void },
  ): HTMLRewriterInstance;
  transform(response: Response): Response;
}

declare const HTMLRewriter: new () => HTMLRewriterInstance;

const FIVE_MINUTES = 300;
const ONE_HOUR = 3600;
// bing only updates daily and throttles shared cloudflare ips, so ask it rarely
const SIX_HOURS = 6 * ONE_HOUR;

const json = (body: unknown, status = 200, maxAge = 0) =>
  Response.json(body, {
    status,
    headers: {
      "Cache-Control": maxAge
        ? `public, max-age=${maxAge}, stale-while-revalidate=${maxAge}`
        : "no-store",
    },
  });

// upstream messages explain a misconfiguration (wrong site, missing permission); secrets never reach them
function reason(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return message.replace(/\s+/g, " ").slice(0, 300);
}

async function handleTrafficApi(
  request: Request,
  env: WorkerEnv,
  source: string,
): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return json({ error: "method not allowed" }, 405);
  }
  if (!isTrafficSource(source)) return json({ error: "unknown source" }, 404);
  const range = new URL(request.url).searchParams.get("range") ?? DEFAULT_RANGE;
  if (!isTrafficRange(range)) return json({ error: "unknown range" }, 400);

  const notConfigured = (key: TrafficSource) =>
    json({ configured: false, missing: missingSettings(key, env) });

  const config = trafficConfig(env);
  try {
    switch (source) {
      case "cloudflare": {
        const settings = config.cloudflare;
        if (!settings) return notConfigured(source);
        const body = await cached(
          `cloudflare:${range}`,
          { ttl: FIVE_MINUTES },
          () => cloudflareStats(settings, range),
        );
        return json(body, 200, 60);
      }
      case "ga": {
        const settings = config.ga;
        if (!settings) return notConfigured(source);
        const body = await cached(`ga:${range}`, { ttl: FIVE_MINUTES }, () =>
          gaStats(settings, range),
        );
        return json(body, 200, 60);
      }
      case "gsc": {
        const settings = config.gsc;
        if (!settings) return notConfigured(source);
        const body = await cached("gsc", { ttl: ONE_HOUR }, () =>
          gscStats(settings),
        );
        return json(body, 200, 300);
      }
      case "bing": {
        const settings = config.bing;
        if (!settings) return notConfigured(source);
        const body = await cached(
          "bing",
          { ttl: SIX_HOURS, backoff: ONE_HOUR },
          () => bingStats(settings),
        );
        return json(body, 200, 300);
      }
    }
  } catch (error) {
    console.warn(`traffic ${source} failed:`, reason(error));
    return json({ error: "unavailable", reason: reason(error) }, 502);
  }
}

function readCookie(header: string | null, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    if (part.slice(0, eq).trim() === name) {
      const raw = part.slice(eq + 1).trim();
      try {
        return decodeURIComponent(raw);
      } catch {
        return raw;
      }
    }
  }
  return undefined;
}

function preferredLocale(request: Request): Locale {
  const cookie = readCookie(request.headers.get("cookie"), LOCALE_COOKIE);
  if (isLocale(cookie)) return cookie;
  const header = request.headers.get("accept-language") ?? "";
  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { tag: tag.toLowerCase(), q: q ? Number(q) : 1 };
    })
    .filter((entry) => entry.tag)
    .sort((a, b) => b.q - a.q);
  for (const { tag } of ranked) {
    const match = matchLocale(tag);
    if (match) return match;
  }
  return DEFAULT_LOCALE;
}

function matchPackIcon(
  path: string,
): { pack: IconPackId; name: string } | null {
  const match = /^\/icons\/([^/]+)\/([^/]+)\/?$/.exec(path);
  if (!match) return null;
  try {
    const pack = decodeURIComponent(match[1]);
    const name = decodeURIComponent(match[2]);
    if (!isIconPack(pack) || !name || name.includes(".")) return null;
    return { pack, name };
  } catch {
    return null;
  }
}

function fetchAsset(
  request: Request,
  env: WorkerEnv,
  pathname: string,
): Promise<Response> {
  const target = new URL(request.url);
  target.pathname = pathname;
  return env.ASSETS.fetch(new Request(target, request));
}

async function serveNotFound(
  request: Request,
  env: WorkerEnv,
  lang: Locale,
): Promise<Response> {
  for (const candidate of [`/${lang}/not-found`, "/404"]) {
    const res = await fetchAsset(request, env, candidate);
    if (res.ok) {
      const headers = new Headers(res.headers);
      if (!headers.has("Content-Type")) {
        headers.set("Content-Type", "text/html; charset=utf-8");
      }
      return new Response(res.body, { status: 404, headers });
    }
  }
  return new Response("Not Found", { status: 404 });
}

async function servePackIcon(
  request: Request,
  env: WorkerEnv,
  lang: Locale,
  pack: IconPackId,
  name: string,
): Promise<Response> {
  const shell = await fetchAsset(request, env, `/${lang}/icons/pack`);
  if (!shell.ok) return serveNotFound(request, env, lang);

  const meta = getIconPackMeta(pack);
  const label = lang === "zh" ? meta.zhName : meta.name;
  const title =
    lang === "zh"
      ? `${name} · ${label} 图标 | ${SITE_NAME}`
      : `${name} · ${label} | ${SITE_NAME}`;
  const description =
    lang === "zh"
      ? `自定义 ${label} 图标 ${name} 的尺寸、描边，支持复制 JSX、Import 与 SVG。`
      : `Customize size and stroke for ${name} from ${label}, with JSX, Import, and SVG copy.`;

  return new HTMLRewriter()
    .on("title", {
      element(el) {
        el.setInnerContent(title);
      },
    })
    .on('meta[name="description"]', {
      element(el) {
        el.setAttribute("content", description);
      },
    })
    .on('meta[property="og:title"]', {
      element(el) {
        el.setAttribute("content", title);
      },
    })
    .on('meta[property="og:description"]', {
      element(el) {
        el.setAttribute("content", description);
      },
    })
    .on('meta[name="twitter:title"]', {
      element(el) {
        el.setAttribute("content", title);
      },
    })
    .on('meta[name="twitter:description"]', {
      element(el) {
        el.setAttribute("content", description);
      },
    })
    .transform(shell);
}

const worker = {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname.startsWith("/api/")) {
      const match = /^\/api\/traffic\/([^/]+)\/?$/.exec(pathname);
      if (match) return handleTrafficApi(request, env, match[1]);
      return json({ error: "not found" }, 404);
    }

    const { lang, path } = splitLocale(pathname);

    if (path === "/sitemap") {
      url.pathname = "/sitemap.xml";
      return Response.redirect(url.toString(), 308);
    }

    const prefixed = pathname !== path;

    if (prefixed && lang === DEFAULT_LOCALE) {
      url.pathname = path;
      return Response.redirect(url.toString(), 307);
    }

    if (prefixed) {
      const packIcon = matchPackIcon(path);
      if (packIcon) {
        return servePackIcon(request, env, lang, packIcon.pack, packIcon.name);
      }
      const asset = await env.ASSETS.fetch(request);
      if (asset.status !== 404) return asset;
      if (/\/[^/]+\.[^/]+$/.test(pathname)) return asset;
      return serveNotFound(request, env, lang);
    }

    // next static export fetches .txt rsc payloads at unprefixed paths for the default locale
    if (pathname === "/index.txt") {
      return fetchAsset(request, env, `/${DEFAULT_LOCALE}.txt`);
    }
    if (pathname.endsWith(".txt")) {
      return fetchAsset(request, env, `/${DEFAULT_LOCALE}${pathname}`);
    }

    if (/\/[^/]+\.[^/]+$/.test(pathname)) {
      return env.ASSETS.fetch(request);
    }

    const preferred = preferredLocale(request);
    if (preferred !== DEFAULT_LOCALE) {
      url.pathname =
        pathname === "/" ? `/${preferred}` : `/${preferred}${pathname}`;
      return new Response(null, {
        status: 307,
        headers: {
          Location: url.toString(),
          Vary: "Accept-Language",
          "Cache-Control": "private, no-store",
        },
      });
    }

    const packIcon = matchPackIcon(pathname);
    if (packIcon) {
      return servePackIcon(
        request,
        env,
        DEFAULT_LOCALE,
        packIcon.pack,
        packIcon.name,
      );
    }

    const cleanPath =
      pathname.length > 1 && pathname.endsWith("/")
        ? pathname.slice(0, -1)
        : pathname;
    const asset = await fetchAsset(
      request,
      env,
      `/${DEFAULT_LOCALE}${cleanPath === "/" ? "" : cleanPath}`,
    );
    if (asset.status === 404) {
      return serveNotFound(request, env, DEFAULT_LOCALE);
    }
    return asset;
  },
};

export default worker;
