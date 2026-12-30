'use client'

import type React from 'react'

import { cn } from '@/lib/utils'
import { useFluidCanvas } from '@/lib/webgl'

export type FluidOrbProps = React.ComponentProps<'div'> & {
  size?: number
  color?: string
}

const FALLBACK: [number, number, number] = [0.1, 0.45, 0.95]

const FRAG = `
void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  float radius = distance(uv, vec2(0.5));
  if (radius >= 0.5) {
    gl_FragColor = vec4(0.0);
    return;
  }
  float t = u_time * 0.22;

  vec2 drift = vec2(
    sin(t) + 0.6 * sin(t * 1.7 + 1.3),
    cos(t * 0.8) + 0.6 * cos(t * 1.3 + 2.1)
  );

  vec2 p = vec2(uv.x * 1.8, uv.y * 1.0) + drift * 0.7;

  vec2 q = vec2(fbm(p + drift), fbm(p + vec2(3.2, 1.5) - drift));
  float f = fbm(p + 1.2 * q);

  float g = clamp(1.0 - uv.y, 0.0, 1.0);
  float anchor = smoothstep(0.0, 0.3, uv.y);
  float shade = clamp(g + (f - 0.5) * 0.8 * anchor, 0.0, 1.0);

  vec3 white = vec3(0.99, 1.0, 1.0);
  vec3 light = mix(white, u_color, 0.5);
  vec3 dark = u_color;

  vec3 col = white;
  col = mix(col, light, smoothstep(0.28, 0.52, shade));
  col = mix(col, dark, smoothstep(0.58, 0.88, shade));

  float edge = 1.0 - smoothstep(0.49, 0.5, radius);

  gl_FragColor = vec4(col * edge, edge);
}
`

export const FluidOrb = ({
  size = 240,
  color = '#1A73F2',
  className,
  style,
  ...props
}: FluidOrbProps) => {
  const { canvasRef, failed } = useFluidCanvas(FRAG, color, FALLBACK)

  return (
    <div
      data-slot="fluid-orb"
      className={cn('relative overflow-hidden rounded-full', className)}
      style={{
        width: size,
        height: size,
        ...style,
      }}
      {...props}
    >
      {failed ? (
        <div className="size-full" style={{ background: `linear-gradient(white, ${color})` }} />
      ) : (
        <canvas ref={canvasRef} aria-hidden="true" className="h-full w-full" />
      )}
    </div>
  )
}

export default FluidOrb
