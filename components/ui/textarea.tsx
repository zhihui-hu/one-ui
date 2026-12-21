import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-20 w-full rounded-xl border border-black/[0.08] bg-white px-3.5 py-2.5 text-base shadow-[0_0.5px_1px_rgba(0,0,0,0.04),inset_0_1px_1px_rgba(0,0,0,0.02)] outline-none placeholder:text-muted-foreground/75 motion-safe:transition-[color,border-color,box-shadow] motion-safe:duration-150 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/35 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 md:text-sm dark:border-white/[0.1] dark:bg-[#1C1C1E] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.25)] dark:aria-invalid:ring-destructive/40",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
