export type WebSource = {
  id: string;
  title: string;
  url: string;
  snippet?: string;
  favicon?: string;
};

export const COLUMNS = 4;
// each result closes this share of the gap left, so the ring fills fast early and never hits the end on its own
const STEP = 0.3;
const START = 0.08;
export const hash = (text: string) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  }
  return h >>> 0;
};

export const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

// without an href an anchor keeps its look but goes nowhere, for previews that shouldn't send visitors away
export function linkTo(url: string, linked: boolean): { href?: string; target?: string; rel?: string } {
  if (!linked || !url.trim()) return {};
  try {
    const { protocol } = new URL(url, "https://example.com");
    return protocol === "https:" || protocol === "http:"
      ? { href: url, target: "_blank", rel: "noreferrer" }
      : {};
  } catch {
    return {};
  }
}

// developer.mozilla.org reads as "mozilla", the way people say it
export const siteName = (url: string) => {
  const parts = hostOf(url).split(".");
  return parts.length > 1 ? parts[parts.length - 2] : parts[0];
};

export function searchResults(sources: WebSource[], searching: boolean, expanded: boolean, progress?: number) {
  const count = sources.length;
  const filled = count === 0 ? START : 1 - (1 - STEP) ** count;
  const overflow = !expanded && count >= COLUMNS;
  return {
    count,
    ring: Math.min(1, Math.max(0, progress !== undefined && Number.isFinite(progress) ? progress : filled)),
    shown: overflow ? sources.slice(0, COLUMNS - 1) : sources,
    hidden: overflow ? sources.slice(COLUMNS - 1) : [],
    skeletons: searching && !overflow ? Math.max(0, COLUMNS - count) : 0,
  };
}
