'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import type { GlassViewHandle, GlassViewSpec, GlassViewStats } from './runtime'

export function useGlassCanvas(spec: GlassViewSpec) {
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null)
  const specRef = useRef(spec)
  const handle = useRef<GlassViewHandle | null>(null)
  const [status, setStatus] = useState<'pending' | 'ready' | 'failed'>('pending')
  const canvasRef = useCallback((node: HTMLCanvasElement | null) => {
    setCanvas(node)
    setStatus('pending')
  }, [])

  useLayoutEffect(() => {
    specRef.current = spec
  }, [spec])

  useEffect(() => {
    if (!canvas) return
    let disposed = false
    import('./runtime')
      .then(({ getGlassRuntime }) => disposed ? null : getGlassRuntime())
      .then((runtime) => {
        if (!runtime || disposed) return
        handle.current = runtime.createView(canvas, () => specRef.current, (ready) => {
          if (!disposed) setStatus(ready ? 'ready' : 'failed')
        })
      })
      .catch((error) => {
        if (disposed) return
        console.warn('Liquid glass renderer unavailable', error)
        setStatus('failed')
      })
    return () => {
      disposed = true
      handle.current?.dispose()
      handle.current = null
    }
  }, [canvas])

  const invalidate = useCallback(() => handle.current?.invalidate(), [])
  const stats = useCallback((): GlassViewStats => handle.current?.stats() ?? { renders: 0, ms: 0 }, [])
  return { canvasRef, invalidate, stats, failed: status === 'failed', ready: status === 'ready' }
}
