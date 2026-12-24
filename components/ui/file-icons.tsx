import * as React from "react";
import { cn } from "@/lib/utils";

export type FileIconKind =
  | "ts"
  | "tsx"
  | "js"
  | "jsx"
  | "json"
  | "md"
  | "css"
  | "html"
  | "py"
  | "go"
  | "rs"
  | "sh"
  | "yaml"
  | "env"
  | "sql"
  | "svg"
  | "png"
  | "lock"
  | "dockerfile"
  | "folder"
  | "folder-open"
  | "default";

const EXTENSION_MAP: Record<string, FileIconKind> = {
  ts: "ts",
  mts: "ts",
  cts: "ts",
  tsx: "tsx",
  js: "js",
  mjs: "js",
  cjs: "js",
  jsx: "jsx",
  json: "json",
  jsonc: "json",
  json5: "json",
  md: "md",
  mdx: "md",
  markdown: "md",
  css: "css",
  scss: "css",
  sass: "css",
  less: "css",
  html: "html",
  htm: "html",
  py: "py",
  pyi: "py",
  go: "go",
  rs: "rs",
  sh: "sh",
  bash: "sh",
  zsh: "sh",
  fish: "sh",
  yml: "yaml",
  yaml: "yaml",
  env: "env",
  sql: "sql",
  svg: "svg",
  png: "png",
  jpg: "png",
  jpeg: "png",
  webp: "png",
  gif: "png",
  ico: "png",
  avif: "png",
  lock: "lock",
  lockb: "lock",
  dockerfile: "dockerfile",
};

export function getFileIconKind(
  name?: string,
  options?: { isFolder?: boolean; isOpen?: boolean },
): FileIconKind {
  if (options?.isFolder) {
    return options.isOpen ? "folder-open" : "folder";
  }
  if (!name) return "default";

  const base = name.split(/[\\/]/).pop()?.trim().toLowerCase() ?? "";
  if (!base) return "default";

  if (
    base === "package-lock.json" ||
    base === "pnpm-lock.yaml" ||
    base === "yarn.lock" ||
    base === "bun.lock" ||
    base === "bun.lockb" ||
    base === "cargo.lock"
  ) {
    return "lock";
  }

  if (
    base === "dockerfile" ||
    base.startsWith("dockerfile.") ||
    base.endsWith(".dockerfile") ||
    base === "docker-compose.yml" ||
    base === "docker-compose.yaml"
  ) {
    return "dockerfile";
  }

  if (base === ".env" || base.startsWith(".env.")) {
    return "env";
  }

  const dotIndex = base.lastIndexOf(".");
  if (dotIndex <= 0 || dotIndex === base.length - 1) return "default";

  const ext = base.slice(dotIndex + 1);
  return EXTENSION_MAP[ext] ?? "default";
}

type BadgeStyle = { bg: string; fg: string; label: string };

const BADGE_STYLES: Partial<Record<FileIconKind, BadgeStyle>> = {
  ts: { bg: "#3178c6", fg: "#ffffff", label: "TS" },
  tsx: { bg: "#0891b2", fg: "#ffffff", label: "TX" },
  js: { bg: "#eab308", fg: "#18181b", label: "JS" },
  jsx: { bg: "#0284c7", fg: "#ffffff", label: "JX" },
  json: { bg: "#d97706", fg: "#ffffff", label: "{}" },
  md: { bg: "#52525b", fg: "#ffffff", label: "MD" },
  css: { bg: "#2563eb", fg: "#ffffff", label: "#" },
  html: { bg: "#ea580c", fg: "#ffffff", label: "<>" },
  py: { bg: "#3b82f6", fg: "#ffffff", label: "PY" },
  go: { bg: "#06b6d4", fg: "#ffffff", label: "GO" },
  rs: { bg: "#b45309", fg: "#ffffff", label: "RS" },
  sh: { bg: "#16a34a", fg: "#ffffff", label: ">_" },
  yaml: { bg: "#dc2626", fg: "#ffffff", label: "YM" },
  env: { bg: "#ca8a04", fg: "#ffffff", label: "EN" },
  sql: { bg: "#7c3aed", fg: "#ffffff", label: "SQ" },
};

export type FileIconProps = Omit<React.ComponentProps<"svg">, "children"> & {
  name?: string;
  kind?: FileIconKind;
  isFolder?: boolean;
  isOpen?: boolean;
  size?: number;
};

export function FileIcon({
  name,
  kind,
  isFolder = false,
  isOpen = false,
  size = 20,
  className,
  ...props
}: FileIconProps) {
  const resolved = kind ?? getFileIconKind(name, { isFolder, isOpen });

  if (resolved === "folder") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
        data-slot="file-icon"
        data-kind={resolved}
        className={cn("shrink-0", className)}
        {...props}
      >
        <path
          d="M2.5 5.5A1.75 1.75 0 0 1 4.25 3.75h3.38c.46 0 .91.19 1.24.51l.92.92c.33.33.77.52 1.24.52h4.72a1.75 1.75 0 0 1 1.75 1.75v7.05a1.75 1.75 0 0 1-1.75 1.75H4.25a1.75 1.75 0 0 1-1.75-1.75V5.5Z"
          fill="#60a5fa"
          fillOpacity="0.22"
          stroke="#3b82f6"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (resolved === "folder-open") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
        data-slot="file-icon"
        data-kind={resolved}
        className={cn("shrink-0", className)}
        {...props}
      >
        <path
          d="M2.5 5.5A1.75 1.75 0 0 1 4.25 3.75h3.1c.46 0 .91.19 1.24.51l.85.85c.33.33.77.52 1.24.52h4.57a1.5 1.5 0 0 1 1.5 1.5v1.37H4.4a1.5 1.5 0 0 0-1.45 1.12L2.5 11.4V5.5Z"
          fill="#60a5fa"
          fillOpacity="0.18"
          stroke="#3b82f6"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M3.1 9.6A1.4 1.4 0 0 1 4.46 8.5h12.28a1.1 1.1 0 0 1 1.06 1.38l-1.35 5.15a1.6 1.6 0 0 1-1.55 1.22H3.95a1.4 1.4 0 0 1-1.36-1.74l.51-4.91Z"
          fill="#60a5fa"
          fillOpacity="0.28"
          stroke="#3b82f6"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (resolved === "svg") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
        data-slot="file-icon"
        data-kind={resolved}
        className={cn("shrink-0", className)}
        {...props}
      >
        <rect x="2.5" y="2.5" width="15" height="15" rx="3.5" fill="#f59e0b" fillOpacity="0.16" stroke="#f59e0b" strokeWidth="1.4" />
        <path d="M6.2 13.5 10 6.5l3.8 7" stroke="#f59e0b" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="10" cy="6.5" r="1.3" fill="#f59e0b" />
        <circle cx="6.2" cy="13.5" r="1.3" fill="#f59e0b" />
        <circle cx="13.8" cy="13.5" r="1.3" fill="#f59e0b" />
      </svg>
    );
  }

  if (resolved === "png") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
        data-slot="file-icon"
        data-kind={resolved}
        className={cn("shrink-0", className)}
        {...props}
      >
        <rect x="2.5" y="3" width="15" height="14" rx="3" fill="#a855f7" fillOpacity="0.16" stroke="#a855f7" strokeWidth="1.4" />
        <circle cx="7.2" cy="7.5" r="1.3" fill="#a855f7" />
        <path d="M4.2 14.5 8 10.6l2.6 2.5 2.1-2.1 3.1 3.5" stroke="#a855f7" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (resolved === "lock") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
        data-slot="file-icon"
        data-kind={resolved}
        className={cn("shrink-0", className)}
        {...props}
      >
        <rect x="4" y="9" width="12" height="8" rx="2" fill="#71717a" fillOpacity="0.18" stroke="#71717a" strokeWidth="1.4" />
        <path d="M6.8 9V6.8a3.2 3.2 0 0 1 6.4 0V9" stroke="#71717a" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="10" cy="13" r="1.1" fill="#71717a" />
      </svg>
    );
  }

  if (resolved === "dockerfile") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
        data-slot="file-icon"
        data-kind={resolved}
        className={cn("shrink-0", className)}
        {...props}
      >
        <path d="M2.8 11.2h12.8c.5 0 .9-.3 1.1-.8l.6-1.3c-.9-.4-1.8-.3-2.5.1-.3-1.2-1.1-1.9-1.9-2.2-.5.8-.6 1.8-.3 2.7H2.8c-.2 2.9 1.6 5.3 5.2 5.3 3.9 0 6.8-1.9 7.9-4.6" fill="#0ea5e9" fillOpacity="0.18" stroke="#0284c7" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="4.5" y="7.5" width="2.2" height="2" rx="0.4" fill="#0284c7" />
        <rect x="7.4" y="7.5" width="2.2" height="2" rx="0.4" fill="#0284c7" />
        <rect x="7.4" y="4.8" width="2.2" height="2" rx="0.4" fill="#0284c7" />
        <rect x="10.3" y="7.5" width="2.2" height="2" rx="0.4" fill="#0284c7" />
      </svg>
    );
  }

  const badge = BADGE_STYLES[resolved];
  if (badge) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
        data-slot="file-icon"
        data-kind={resolved}
        className={cn("shrink-0", className)}
        {...props}
      >
        <rect x="2" y="2" width="16" height="16" rx="4" fill={badge.bg} />
        <text
          x="10"
          y="13.2"
          textAnchor="middle"
          fill={badge.fg}
          fontSize="7.4"
          fontWeight="700"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          {badge.label}
        </text>
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      data-slot="file-icon"
      data-kind="default"
      className={cn("shrink-0 text-muted-foreground", className)}
      {...props}
    >
      <path
        d="M5 2.75h6.5L15.75 7v10.25A1.25 1.25 0 0 1 14.5 18.5h-9.5a1.25 1.25 0 0 1-1.25-1.25V4A1.25 1.25 0 0 1 5 2.75Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M11.25 2.75V7.25h4.5" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}
