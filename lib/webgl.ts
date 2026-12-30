"use client";

import { useEffect, useRef, useState } from "react";
import { observeVisibility } from "@/lib/observe-visibility";

const VERT = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const NOISE = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_resolution;
uniform float u_time;
uniform vec3 u_color;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.6;
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p *= 2.0;
    a *= 0.5;
  }
  return v;
}

`;

type Rgb = [number, number, number];

type CompiledProgram = {
  program: WebGLProgram;
  dispose: () => void;
};

function hexToRgb(hex: string, fallback: Rgb): Rgb {
  let h = hex.replace("#", "").trim();
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  const n = parseInt(h, 16);
  if (h.length !== 6 || Number.isNaN(n)) return fallback;
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

function createProgram(
  gl: WebGLRenderingContext,
  fragmentSource: string,
): CompiledProgram | null {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERT);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, NOISE + fragmentSource);
  const program = gl.createProgram();

  const cleanup = () => {
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
    if (program) gl.deleteProgram(program);
  };

  if (!vertex || !fragment || !program) {
    cleanup();
    return null;
  }

  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    cleanup();
    return null;
  }

  return { program, dispose: cleanup };
}

function bindFullscreenTriangle(
  gl: WebGLRenderingContext,
  program: WebGLProgram,
) {
  const buffer = gl.createBuffer();
  if (!buffer) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );

  const location = gl.getAttribLocation(program, "a_pos");
  gl.enableVertexAttribArray(location);
  gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);

  return buffer;
}

function createFluidRenderer(canvas: HTMLCanvasElement, fragment: string) {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  });
  if (!gl || gl.isContextLost()) return null;
  const compiled = createProgram(gl, fragment);
  if (!compiled) return null;
  const { program } = compiled;
  gl.useProgram(program);
  const triangle = bindFullscreenTriangle(gl, program);
  if (!triangle) {
    compiled.dispose();
    return null;
  }
  const resolution = gl.getUniformLocation(program, "u_resolution");
  const color = gl.getUniformLocation(program, "u_color");
  const time = gl.getUniformLocation(program, "u_time");

  return {
    update(width: number, height: number, rgb: Rgb) {
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      gl.viewport(0, 0, width, height);
      gl.uniform2f(resolution, width, height);
      gl.uniform3f(color, ...rgb);
    },
    draw(seconds: number) {
      gl.uniform1f(time, seconds);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteBuffer(triangle);
      compiled.dispose();
    },
  };
}

const FRAME_MS = 1000 / 30;

export function useFluidCanvas(
  fragment: string,
  color: string,
  fallback: Rgb,
  scale?: number,
  offset = 0,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const rgb = useRef<Rgb>(fallback);
  const refresh = useRef<(() => void) | null>(null);

  useEffect(() => {
    rgb.current = hexToRgb(color, fallback);
    refresh.current?.();
  }, [color, fallback]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || failed) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now();
    let renderer: ReturnType<typeof createFluidRenderer> = null;
    let visible = false;
    let lost = false;
    let frame = 0;
    let last = 0;

    function pause() {
      cancelAnimationFrame(frame);
      frame = 0;
    }

    function tick(now: number) {
      const elapsedFrames = Math.floor((now - last + 0.5) / FRAME_MS);
      if (elapsedFrames > 0) {
        last += elapsedFrames * FRAME_MS;
        renderer?.draw(offset + (now - start) / 1000);
      }
      frame = requestAnimationFrame(tick);
    }

    const update = () => {
      pause();
      if (lost || !visible) return;
      const { clientWidth, clientHeight } = canvas;
      if (!clientWidth || !clientHeight) return;
      renderer ??= createFluidRenderer(canvas, fragment);
      if (!renderer) {
        setFailed(true);
        return;
      }
      const ratio = scale ?? Math.min(window.devicePixelRatio || 1, 2);
      renderer.update(
        Math.max(1, Math.round(clientWidth * ratio)),
        Math.max(1, Math.round(clientHeight * ratio)),
        rgb.current,
      );
      last = performance.now();
      renderer.draw(offset + (motion.matches ? 0 : (last - start) / 1000));
      if (!motion.matches) frame = requestAnimationFrame(tick);
    };

    const onLost = (event: Event) => {
      event.preventDefault();
      lost = true;
      pause();
      renderer = null;
    };
    const onRestored = () => {
      lost = false;
      update();
    };
    const resize = new ResizeObserver(update);
    resize.observe(canvas);
    motion.addEventListener("change", update);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    refresh.current = update;
    const disconnect = observeVisibility(canvas, (inView) => {
      visible = inView;
      update();
    });

    return () => {
      refresh.current = null;
      disconnect();
      resize.disconnect();
      motion.removeEventListener("change", update);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      renderer?.dispose();
    };
  }, [failed, fragment, offset, scale]);

  return { canvasRef, failed };
}
