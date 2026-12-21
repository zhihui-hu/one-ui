import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-9 w-full min-w-0 rounded-xl border border-black/[0.08] bg-white px-3.5 py-1 text-base shadow-[0_0.5px_1px_rgba(0,0,0,0.04),inset_0_1px_1px_rgba(0,0,0,0.02)] outline-none selection:bg-primary selection:text-primary-foreground file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground/75 motion-safe:transition-[color,border-color,box-shadow] motion-safe:duration-150 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/35 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 md:text-sm dark:border-white/[0.1] dark:bg-[#1C1C1E] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.25)] dark:aria-invalid:ring-destructive/40",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
