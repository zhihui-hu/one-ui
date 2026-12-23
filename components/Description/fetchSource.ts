export type SourceFile = { path: string; target?: string; content: string };
export type SourceEntry = {
  name: string;
  files: SourceFile[];
  dependencies: string[];
  registryDependencies: string[];
};

export async function fetchSource(registry: string, signal?: AbortSignal): Promise<SourceEntry> {
  const version = process.env.NEXT_PUBLIC_BUILD_TIME ?? "dev";
  const response = await fetch(`/r/${encodeURIComponent(registry)}.json?v=${encodeURIComponent(version)}`, { signal });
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
  return {
    name: registry,
    files,
    dependencies: item.dependencies ?? [],
    registryDependencies: (item.registryDependencies ?? []).flatMap((dep) => {
      const local = dep.match(/^(?:https:\/\/ui\.huzhihui\.com\/r\/)?([a-z0-9-]+)(?:\.json)?$/i);
      return local ? [local[1]] : [];
    }),
  };
}

export function copySource(entry: SourceEntry) {
  if (entry.files.length === 1) return entry.files[0].content;
  return entry.files.map((file) => `// ${file.target ?? file.path}\n${file.content.trimEnd()}`).join("\n\n");
}
