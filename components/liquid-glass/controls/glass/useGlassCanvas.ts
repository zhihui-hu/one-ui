"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GlassViewHandle, GlassViewSpec } from "./runtime";

export function useGlassCanvas(spec: GlassViewSpec) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const specRef = useRef(spec);
  specRef.current = spec;
  const handle = useRef<GlassViewHandle | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    let frame = 0;
    import("./runtime")
      .then(({ getGlassRuntime }) => getGlassRuntime())
      .then((runtime) =>
        disposed ? null : runtime.createView(canvas, () => specRef.current),
      )
      .then((view) => {
        if (!view) return;
        if (disposed) {
          view.dispose();
          return;
        }
        handle.current = view;
        frame = requestAnimationFrame(() => setReady(true));
      })
      .catch(() => {});

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      handle.current?.dispose();
      handle.current = null;
    };
  }, []);

  useEffect(() => {
    handle.current?.invalidate();
  });

  const invalidate = useCallback(() => handle.current?.invalidate(), []);
  return { canvasRef, invalidate, ready };
}
