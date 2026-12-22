"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type ImageStatus = "loading" | "loaded" | "error";

type AvatarContextValue = {
  status: ImageStatus;
  setStatus: (status: ImageStatus) => void;
};

const AvatarContext = React.createContext<AvatarContextValue | null>(null);

function Avatar({
  className,
  size = "default",
  hint,
  children,
  ...props
}: React.ComponentProps<"span"> & {
  size?: "default" | "sm" | "lg";
  hint?: string;
}) {
  const [status, setStatus] = React.useState<ImageStatus>("loading");

  return (
    <AvatarContext.Provider value={{ status, setStatus }}>
      <span
        data-slot="avatar"
        data-size={size}
        tabIndex={hint ? 0 : undefined}
        role={hint ? "img" : undefined}
        aria-label={hint}
        className={cn(
          "group/avatar relative flex size-8 focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring hover:z-20 shrink-0 rounded-full select-none data-[size=lg]:size-10 data-[size=sm]:size-6",
          className,
        )}
        {...props}
      >
        {children}
        {hint && (
          <span
            data-slot="avatar-hint"
            aria-hidden
            className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 max-w-48 -translate-x-1/2 truncate rounded-lg bg-foreground px-2.5 py-1 text-xs font-medium text-background opacity-0 shadow-sm group-hover/avatar:opacity-100 group-focus-visible/avatar:opacity-100 motion-safe:translate-y-1 motion-safe:transition motion-safe:group-hover/avatar:translate-y-0 motion-safe:group-focus-visible/avatar:translate-y-0"
          >
            {hint}
          </span>
        )}
      </span>
    </AvatarContext.Provider>
  );
}

function AvatarImage({
  className,
  src,
  alt = "",
  onLoad,
  onError,
  ...props
}: React.ComponentProps<"img">) {
  const ctx = React.useContext(AvatarContext);

  if (!src || ctx?.status === "error") return null;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      data-slot="avatar-image"
      src={src}
      alt={alt}
      onLoad={(e) => {
        ctx?.setStatus("loaded");
        onLoad?.(e);
      }}
      onError={(e) => {
        ctx?.setStatus("error");
        onError?.(e);
      }}
      className={cn(
        "aspect-square size-full rounded-full object-cover",
        ctx?.status !== "loaded" && "sr-only",
        className,
      )}
      {...props}
    />
  );
}

function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<"span">) {
  const ctx = React.useContext(AvatarContext);

  if (ctx?.status === "loaded") return null;

  return (
    <span
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center rounded-full bg-muted text-sm text-muted-foreground group-data-[size=sm]/avatar:text-xs",
        className,
      )}
      {...props}
    />
  );
}

function AvatarBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-badge"
      className={cn(
        "absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-background select-none",
        "group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden",
        "group-data-[size=default]/avatar:size-2.5 group-data-[size=default]/avatar:[&>svg]:size-2",
        "group-data-[size=lg]/avatar:size-3 group-data-[size=lg]/avatar:[&>svg]:size-2",
        className,
      )}
      {...props}
    />
  );
}

function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        "group/avatar-group flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background *:data-[slot=avatar]:motion-safe:transition-transform *:data-[slot=avatar]:motion-safe:duration-200 *:data-[slot=avatar]:motion-safe:ease-[cubic-bezier(0.34,1.45,0.64,1)] *:data-[slot=avatar]:hover:z-10 *:data-[slot=avatar]:motion-safe:hover:-translate-y-0.5 *:data-[slot=avatar]:motion-safe:hover:scale-115 *:data-[slot=avatar]:motion-safe:focus-visible:scale-115 *:data-[slot=avatar]:motion-safe:focus-visible:-translate-y-0.5",
        "motion-safe:[&>[data-slot=avatar]:has(+[data-slot=avatar]:is(:hover,:focus-visible))]:-translate-x-1 motion-safe:[&>[data-slot=avatar]:has(+[data-slot=avatar]:is(:hover,:focus-visible))]:scale-105",
        "motion-safe:[&>[data-slot=avatar]:is(:hover,:focus-visible)+[data-slot=avatar]]:translate-x-1 motion-safe:[&>[data-slot=avatar]:is(:hover,:focus-visible)+[data-slot=avatar]]:scale-105",
        className,
      )}
      {...props}
    />
  );
}

function AvatarGroupCount({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group-count"
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm text-muted-foreground ring-2 ring-background [&>svg]:size-4",
        className,
      )}
      {...props}
    />
  );
}

export {
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarBadge,
  AvatarGroup,
  AvatarGroupCount,
};
