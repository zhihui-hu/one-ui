import { useMemo, type CSSProperties } from "react";
import { applyStrokeWidth } from "./packs";

interface PackIconSvgProps {
  body: string;
  width: number;
  height: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  rotate?: number;
  flipH?: boolean;
  flipV?: boolean;
  className?: string;
}

export function PackIconSvg({
  body,
  width,
  height,
  size = 24,
  strokeWidth,
  color,
  rotate = 0,
  flipH = false,
  flipV = false,
  className,
}: PackIconSvgProps) {
  const html = useMemo(
    () => (strokeWidth !== undefined ? applyStrokeWidth(body, strokeWidth) : body),
    [body, strokeWidth],
  );

  const style = useMemo<CSSProperties | undefined>(() => {
    const transforms: string[] = [];
    if (rotate % 360 !== 0) transforms.push(`rotate(${rotate}deg)`);
    if (flipH) transforms.push("scaleX(-1)");
    if (flipV) transforms.push("scaleY(-1)");

    const hasColor = Boolean(color && color !== "currentColor");
    if (!hasColor && transforms.length === 0) return undefined;

    return {
      ...(hasColor ? { color } : undefined),
      ...(transforms.length > 0 ? { transform: transforms.join(" ") } : undefined),
    };
  }, [color, rotate, flipH, flipV]);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      style={style}
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
