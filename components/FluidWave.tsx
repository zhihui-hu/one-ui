"use client";

import { useFluidCanvas } from "@/lib/webgl";

const FALLBACK: [number, number, number] = [1, 1, 1];

// rendered below native resolution, then upscaled by css, which softens the flame and cuts the pixel cost
const RESOLUTION_SCALE = 0.5;

// the field is already fully developed at t=0, so start mid flow rather than at the origin of the noise
const TIME_OFFSET = 18;

const FRAG = `
void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  float t = u_time * 0.18;

  // a lean, so the tongues are not perfectly vertical
  float x = uv.x + 0.05 * sin(uv.y * 3.2 + t * 0.6);

  // turbulence scrolling upward is what makes the licks climb
  float a = fbm(vec2(x * 2.6, uv.y * 1.6 - t));
  float b = fbm(vec2(x * 5.3 + 4.2, uv.y * 2.9 - t * 1.5));
  float f = a * 0.72 + b * 0.34;

  // subtracting height tapers every tongue to a tip
  float e = clamp(f * 2.4 - uv.y * 2.3, 0.0, 1.0);

  // transparent so the footer background shows through in either theme; premultiplied to match the canvas compositor
  float alpha = 0.3 * smoothstep(0.06, 0.5, e) + 0.7 * smoothstep(0.5, 0.96, e);

  gl_FragColor = vec4(u_color * alpha, alpha);
}
`;

export default function FluidWave({ color = "#0088ff" }: { color?: string }) {
  const { canvasRef, failed } = useFluidCanvas(
    FRAG, color, FALLBACK, RESOLUTION_SCALE, TIME_OFFSET,
  );

  if (failed) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 blur-3xl"
        style={{
          background: `radial-gradient(120% 100% at 50% 100%, ${color} 35%, transparent 75%)`,
        }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
