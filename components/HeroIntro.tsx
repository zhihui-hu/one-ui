import type { CSSProperties, ReactNode } from "react";

const STEP_MS = 90;

const stepStyle = (index: number): CSSProperties => ({
  animationDelay: `${index * STEP_MS}ms`,
});

export default function HeroIntro({
  headline,
  sub,
  badge,
  children,
}: {
  headline: ReactNode;
  sub: ReactNode;
  badge?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      {badge && (
        <div className="hero-rise mb-1" style={stepStyle(0)}>
          {badge}
        </div>
      )}

      <h1
        className="hero-rise hero-title max-w-4xl text-black dark:text-white"
        style={stepStyle(badge ? 1 : 0)}
      >
        {headline}
      </h1>

      <p
        className="hero-rise page-intro max-w-xl text-balance text-black/65 sm:text-[1.125rem] dark:text-white/65"
        style={stepStyle(badge ? 2 : 1)}
      >
        {sub}
      </p>

      <div className="hero-rise" style={stepStyle(badge ? 3 : 2)}>
        {children}
      </div>
    </>
  );
}
