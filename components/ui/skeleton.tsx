import * as React from "react";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export type SkeletonProps = React.ComponentProps<"div"> & {
  loading?: boolean;
  fallback?: React.ReactNode;
};

function Skeleton({ className, loading, fallback, children, ...props }: SkeletonProps) {
  if (loading === undefined) {
    return (
      <div
        data-slot="skeleton"
        className={cn("rounded-md bg-accent motion-safe:animate-pulse", className)}
        {...props}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      data-slot="skeleton"
      data-loading={loading}
      aria-busy={loading}
      className={cn("grid min-w-0 rounded-md", className)}
      {...props}
    >
      <div
        aria-hidden
        inert
        className={cn(
          "pointer-events-none min-w-0 rounded-[inherit] [grid-area:1/1] motion-safe:transition-opacity motion-safe:duration-200",
          !loading && "opacity-0",
        )}
      >
        {fallback ?? (
          <div className="grid size-full place-items-center">
            <Spinner aria-hidden animating={loading} className="size-5 text-muted-foreground" />
          </div>
        )}
      </div>
      <div
        inert={loading}
        aria-hidden={loading || undefined}
        className={cn(
          "min-w-0 [grid-area:1/1] motion-safe:transition-[opacity,filter] motion-safe:duration-200",
          loading ? "pointer-events-none opacity-0 motion-safe:blur-sm" : "opacity-100",
        )}
      >
        {children}
      </div>
    </div>
  );
}

export { Skeleton };
