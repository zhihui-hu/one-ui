import { useEffect, useState } from "react";

export type SourceFile = { path: string; target?: string; content: string };
export type SourceEntry = {
  name: string;
  files: SourceFile[];
  dependencies: string[];
  registryDependencies: string[];
};

const sharedItems = new Map<string, SourceEntry>();

async function fetchItem(registry: string, signal: AbortSignal): Promise<SourceEntry> {
  const cached = sharedItems.get(registry);
  if (cached) return cached;
  const path = registry.split("/").map(encodeURIComponent).join("/");
  const version = process.env.NEXT_PUBLIC_BUILD_TIME ?? "dev";
  const response = await fetch(`/r/${path}.json?v=${encodeURIComponent(version)}`, { signal });
  if (!response.ok) throw new Error(String(response.status));
  const item: Partial<SourceEntry> = await response.json();
  const files =
    item.files?.filter(
      (file) =>
        typeof file.content === "string" &&
        file.content &&
        !/(?:^|\/)LICENSE(?:\.[^/]+)?$/i.test(file.path),
    ) ?? [];
  if (files.length === 0) throw new Error(registry);
  const result = {
    name: registry,
    files,
    dependencies: item.dependencies ?? [],
    registryDependencies: (item.registryDependencies ?? []).flatMap((dep) => {
      const local = dep.match(/^(?:https:\/\/ui\.huzhihui\.com\/r\/)?([a-z0-9-]+)(?:\.json)?$/i);
      return local ? [local[1]] : [];
    }),
  };
  if (process.env.NODE_ENV === "production" && registry.startsWith("shared-")) {
    sharedItems.set(registry, result);
  }
  return result;
}

async function fetchSource(registry: string, signal: AbortSignal): Promise<SourceEntry> {
  const visited = new Set([registry]);
  const files = new Map<string, SourceFile>();
  const dependencies = new Set<string>();
  const registryDependencies = new Set<string>();
  let pending = [registry];

  while (pending.length) {
    const items = await Promise.all(pending.map((name) => fetchItem(name, signal)));
    pending = [];
    for (const item of items) {
      for (const file of item.files) files.set(file.target ?? file.path, file);
      for (const name of item.dependencies) dependencies.add(name);
      for (const name of item.registryDependencies) {
        if (!name.startsWith("shared-")) {
          registryDependencies.add(name);
        } else if (!visited.has(name)) {
          visited.add(name);
          pending.push(name);
        }
      }
    }
  }

  return {
    name: registry,
    files: [...files.values()],
    dependencies: [...dependencies],
    registryDependencies: [...registryDependencies],
  };
}

export function useRegistrySource(registry?: string) {
  const [result, setResult] = useState<{
    registry: string;
    source: SourceEntry | null;
  } | null>(null);
  const current = result?.registry === registry ? result : null;

  useEffect(() => {
    if (!registry || current) return;
    const controller = new AbortController();
    fetchSource(registry, controller.signal)
      .then((source) => {
        if (!controller.signal.aborted) setResult({ registry, source });
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ registry, source: null });
      });
    return () => controller.abort();
  }, [registry, current]);

  return {
    source: current?.source ?? null,
    failed: current?.source === null,
    retry: () => setResult(null),
  };
}

export function copySource(entry: SourceEntry) {
  if (entry.files.length === 1) return entry.files[0].content;
  return entry.files.map((file) => `// ${file.target ?? file.path}\n${file.content.trimEnd()}`).join("\n\n");
}
