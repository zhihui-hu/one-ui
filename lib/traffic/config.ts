import { SITE_URL } from "@/lib/site";

export type TrafficConfig = {
  cloudflare?: { token: string; zone: string; host: string };
  ga?: { property: string; credentials: string };
  gsc?: { site: string; credentials: string };
  bing?: { site: string; key: string };
};

type EnvSource = Record<string, unknown>;

function read(name: string, env?: EnvSource) {
  const fromEnv = env?.[name];
  const raw = typeof fromEnv === "string" ? fromEnv : process.env[name];
  const value = raw?.trim();
  return value ? value : undefined;
}

// a source with half its settings stays off instead of failing the whole page
export function trafficConfig(env?: EnvSource): TrafficConfig {
  const config: TrafficConfig = {};

  const token = read("CLOUDFLARE_ANALYTICS_TOKEN", env);
  const zone = read("CLOUDFLARE_ZONE_ID", env);
  if (token && zone) {
    const host = read("CLOUDFLARE_HOST", env) ?? new URL(SITE_URL).host;
    config.cloudflare = { token, zone, host };
  }

  const googleKey = read("GOOGLE_SERVICE_ACCOUNT_JSON", env);
  const property = read("GA4_PROPERTY_ID", env);
  if (googleKey && property && /^\d+$/.test(property)) {
    config.ga = { property, credentials: googleKey };
  }
  const gscSite = read("GSC_SITE_URL", env);
  if (googleKey && gscSite)
    config.gsc = { site: gscSite, credentials: googleKey };

  const bingKey = read("BING_WEBMASTER_API_KEY", env);
  if (bingKey) {
    config.bing = {
      key: bingKey,
      site: read("BING_WEBMASTER_SITE_URL", env) ?? `${SITE_URL}/`,
    };
  }
  return config;
}

const REQUIRED: Record<keyof TrafficConfig, string[]> = {
  cloudflare: ["CLOUDFLARE_ANALYTICS_TOKEN", "CLOUDFLARE_ZONE_ID"],
  ga: ["GOOGLE_SERVICE_ACCOUNT_JSON", "GA4_PROPERTY_ID"],
  gsc: ["GOOGLE_SERVICE_ACCOUNT_JSON", "GSC_SITE_URL"],
  bing: ["BING_WEBMASTER_API_KEY"],
};

// names only, never values, so the page can say which setting is missing
export function missingSettings(
  source: keyof TrafficConfig,
  env?: EnvSource,
): string[] {
  return REQUIRED[source].filter((name) => {
    const value = read(name, env);
    if (name === "GA4_PROPERTY_ID") return !value || !/^\d+$/.test(value);
    return !value;
  });
}
