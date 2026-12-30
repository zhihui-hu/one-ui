// Canvas2D helpers for the layers beneath the glass. Coordinates are CSS px.

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2))
  ctx.beginPath()
  ctx.roundRect(x, y, Math.max(w, 0), Math.max(h, 0), rr)
}

export type GlassTrack = {
  x: number
  y: number
  length: number
  height: number
  fillEnd: number
  track: string
  accent: string
  fillOpacity?: number
  rtl?: boolean
}

export function sameTrack(a: GlassTrack, b: GlassTrack) {
  return a.x === b.x && a.y === b.y && a.length === b.length && a.height === b.height &&
    a.fillEnd === b.fillEnd && a.fillOpacity === b.fillOpacity && a.rtl === b.rtl &&
    a.track === b.track && a.accent === b.accent
}

export function drawTrack(ctx: CanvasRenderingContext2D, o: GlassTrack) {
  const { x, y, length, height, fillEnd } = o
  roundRect(ctx, x, y - height / 2, length, height, height / 2)
  ctx.fillStyle = o.track
  ctx.fill()

  const end = Math.max(x + height, fillEnd)
  if (fillEnd <= x || (o.fillOpacity ?? 1) <= 0) return
  ctx.save()
  ctx.globalAlpha = o.fillOpacity ?? 1
  roundRect(ctx, x, y - height / 2, end - x, height, height / 2)
  ctx.fillStyle = o.accent
  ctx.fill()
  ctx.restore()
}
