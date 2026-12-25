import { useMemo } from "react";
import { applyStrokeWidth } from "./packs";

interface PackIconSvgProps {
  body: string;
  width: number;
  height: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function PackIconSvg({
  body,
  width,
  height,
  size = 24,
  strokeWidth,
  className,
}: PackIconSvgProps) {
  const html = useMemo(
    () => (strokeWidth !== undefined ? applyStrokeWidth(body, strokeWidth) : body),
    [body, strokeWidth],
  );

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
