import * as React from "react";
import { cn } from "@/lib/utils";

// 8 clockwise spokes with UiUi ActivityIndicatorView 16-step 0.8s sweep-shine opacity table
const SPOKES = [
  { angle: 0, delay: "0s", restOpacity: 1 },
  { angle: 45, delay: "-0.7s", restOpacity: 0.32 },
  { angle: 90, delay: "-0.6s", restOpacity: 0.32 },
  { angle: 135, delay: "-0.5s", restOpacity: 0.32 },
  { angle: 180, delay: "-0.4s", restOpacity: 0.405 },
  { angle: 225, delay: "-0.3s", restOpacity: 0.575 },
  { angle: 270, delay: "-0.2s", restOpacity: 0.745 },
  { angle: 315, delay: "-0.1s", restOpacity: 0.915 },
] as const;

const SWEEP_SHINE_CSS = `
@keyframes one-ui-sweep-shine {
  0% { opacity: 1; }
  6.25% { opacity: 0.915; }
  12.5% { opacity: 0.83; }
  18.75% { opacity: 0.745; }
  25% { opacity: 0.66; }
  31.25% { opacity: 0.575; }
  37.5% { opacity: 0.49; }
  43.75% { opacity: 0.405; }
  50%, 100% { opacity: 0.32; }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="spinner-spoke"] { animation: none !important; }
}
`;

const SWEEP_TEXT_CSS = `
@keyframes one-ui-text-sweep-shine {
  0% { background-position: 180% 0; }
  100% { background-position: -80% 0; }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="sweep-shine-text"] {
    animation: none !important;
    background-image: none !important;
    -webkit-text-fill-color: currentColor !important;
    color: inherit !important;
  }
}
`;

export type SpinnerProps = React.ComponentProps<"svg"> & {
  animating?: boolean;
  hidesWhenStopped?: boolean;
};

function Spinner({
  className,
  animating = true,
  hidesWhenStopped = false,
  ...props
}: SpinnerProps) {
  if (!animating && hidesWhenStopped) return null;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      role="status"
      aria-label="Loading"
      data-slot="spinner"
      data-animating={animating ? "true" : "false"}
      className={cn("size-4 shrink-0 text-current", className)}
      {...props}
    >
      <style>{SWEEP_SHINE_CSS}</style>
      {SPOKES.map(({ angle, delay, restOpacity }) => (
        <rect
          key={angle}
          data-slot="spinner-spoke"
          x="10.95"
          y="1.75"
          width="2.1"
          height="6.4"
          rx="1.05"
          fill="currentColor"
          opacity={restOpacity}
          transform={`rotate(${angle} 12 12)`}
          style={
            animating
              ? {
                  animation: `one-ui-sweep-shine 0.8s step-end ${delay} infinite`,
                }
              : undefined
          }
        />
      ))}
    </svg>
  );
}

export type SweepShineTextProps = React.ComponentProps<"span"> & {
  animating?: boolean;
  duration?: number;
};

function SweepShineText({
  className,
  animating = true,
  duration = 1.8,
  style,
  children,
  ...props
}: SweepShineTextProps) {
  return (
    <span
      data-slot="sweep-shine-text"
      data-animating={animating ? "true" : "false"}
      className={cn("inline-block bg-clip-text font-medium", className)}
      style={
        animating
          ? {
              backgroundImage:
                "linear-gradient(110deg, color-mix(in srgb, currentColor 42%, transparent) 32%, currentColor 50%, color-mix(in srgb, currentColor 42%, transparent) 68%)",
              backgroundSize: "240% 100%",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              animation: `one-ui-text-sweep-shine ${duration}s linear infinite`,
              ...style,
            }
          : style
      }
      {...props}
    >
      <style>{SWEEP_TEXT_CSS}</style>
      {children}
    </span>
  );
}

export { Spinner, SweepShineText };
