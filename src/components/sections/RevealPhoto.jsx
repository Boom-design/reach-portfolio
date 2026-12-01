import { useEffect, useRef, useState } from 'react'

// Where the picture sits inside the polaroid frame of magic.jpg (percent of the image).
// The reveal canvas covers only this area so the white frame stays visible.
const INNER = { left: '6.15%', top: '6.75%', width: '87.3%', height: '75.5%' }

// Where to draw the hover image inside that area, as fractions of the area's width/height.
// Tuned so Deadpool's face lines up with the face in magic.jpg.
const FIGURE = { left: 0.005, top: 0.294, width: 1.073 }

const BRUSH = 0.24 // brush radius, as a fraction of the area's width
const BUILD = 0.12 // how fast a spot turns into the hover image (per 1/60 s)
// How fast a spot turns back: the mask loses FADE of its strength every FADE_MS milliseconds.
// A bigger step less often (instead of a tiny step every frame) avoids 8-bit rounding
// leaving a faint ghost that never fully disappears. Time-based so it runs the same at any frame rate.
const FADE = 0.07
const FADE_MS = 50
const IDLE_MS = 2500 // after the last brush stroke, clear everything and stop animating
const FOLLOW = 0.18 // how closely the brush follows the cursor (0..1)

// Photo where the area under the cursor turns into a second image, like a soft brush.
// Spots you leave slowly turn back. On touch screens, tapping reveals around the finger.
export default function RevealPhoto({ src, hoverSrc, alt }) {
  const areaRef = useRef(null)
  const canvasRef = useRef(null)
  const [figure, setFigure] = useState(null)

  // Only enable the effect if the hover image actually exists.
  useEffect(() => {
    if (!hoverSrc) return
    const img = new Image()
    img.onload = () => setFigure(img)
    img.src = hoverSrc
  }, [hoverSrc])

  useEffect(() => {
    const area = areaRef.current
    const canvas = canvasRef.current
    if (!figure || !area || !canvas) return

    const ctx = canvas.getContext('2d')
    const layer = document.createElement('canvas') // hover image + red backdrop, drawn once per resize
    const mask = document.createElement('canvas') // where the brush has painted
    const maskCtx = mask.getContext('2d')
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, inside: false, holdUntil: 0 }
    let raf = 0
    let idleUntil = 0 // time when the reveal has fully faded and the loop can stop
    let lastFade = 0
    let lastFrame = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.round(area.clientWidth * dpr)
      const h = Math.round(area.clientHeight * dpr)
      for (const c of [canvas, layer, mask]) {
        c.width = w
        c.height = h
      }
      const l = layer.getContext('2d')
      const bg = l.createLinearGradient(0, 0, 0, h)
      bg.addColorStop(0, '#a3141f')
      bg.addColorStop(1, '#45060b')
      l.fillStyle = bg
      l.fillRect(0, 0, w, h)
      const glow = l.createRadialGradient(w * 0.5, h * 0.4, 0, w * 0.5, h * 0.4, w * 0.7)
      glow.addColorStop(0, 'rgba(255,80,90,0.45)')
      glow.addColorStop(1, 'rgba(255,80,90,0)')
      l.fillStyle = glow
      l.fillRect(0, 0, w, h)
      const fw = FIGURE.width * w
      const fh = fw * (figure.height / figure.width)
      l.drawImage(figure, FIGURE.left * w, FIGURE.top * h, fw, fh)
    }

    const frame = (now) => {
      const w = canvas.width
      const h = canvas.height
      const frames = Math.min(6, Math.max(0.25, (now - lastFrame) / (1000 / 60))) // elapsed time in 60fps frames
      lastFrame = now
      pointer.x += (pointer.tx - pointer.x) * FOLLOW
      pointer.y += (pointer.ty - pointer.y) * FOLLOW
      const brushing = pointer.inside || now < pointer.holdUntil

      // Fade what was painted before, so old spots slowly turn back.
      const steps = Math.min(10, Math.floor((now - lastFade) / FADE_MS))
      if (steps > 0) {
        lastFade += steps * FADE_MS
        maskCtx.globalCompositeOperation = 'destination-out'
        maskCtx.fillStyle = `rgba(0,0,0,${1 - Math.pow(1 - FADE, steps)})`
        maskCtx.fillRect(0, 0, w, h)
      }
      const idle = !brushing && now >= idleUntil
      if (idle) maskCtx.clearRect(0, 0, w, h)

      // Paint a soft dot under the cursor.
      if (brushing) {
        const r = BRUSH * w
        const build = 1 - Math.pow(1 - BUILD, frames)
        const g = maskCtx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, r)
        g.addColorStop(0, `rgba(0,0,0,${build})`)
        g.addColorStop(0.55, `rgba(0,0,0,${build * 0.8})`)
        g.addColorStop(1, 'rgba(0,0,0,0)')
        maskCtx.globalCompositeOperation = 'source-over'
        maskCtx.fillStyle = g
        maskCtx.fillRect(pointer.x - r, pointer.y - r, r * 2, r * 2)
        idleUntil = now + IDLE_MS
      }

      // Show the hover layer only where the mask is painted.
      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(layer, 0, 0)
      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(mask, 0, 0)

      // Keep animating until everything has faded back.
      raf = idle ? 0 : requestAnimationFrame(frame)
    }

    const start = () => {
      if (raf) return
      lastFade = lastFrame = performance.now()
      raf = requestAnimationFrame(frame)
    }

    const toLocal = (e) => {
      const rect = area.getBoundingClientRect()
      const scale = canvas.width / rect.width
      return { x: (e.clientX - rect.left) * scale, y: (e.clientY - rect.top) * scale }
    }

    const onMove = (e) => {
      const p = toLocal(e)
      pointer.tx = p.x
      pointer.ty = p.y
      if (!pointer.inside) {
        // Start the brush where the cursor entered instead of sliding in from the last spot.
        pointer.x = p.x
        pointer.y = p.y
      }
      pointer.inside = e.pointerType === 'mouse'
      if (e.pointerType !== 'mouse') pointer.holdUntil = performance.now() + 1200
      start()
    }
    const onLeave = () => {
      pointer.inside = false
    }
    // pointerleave can be skipped when the cursor jumps quickly, so also check moves anywhere on the page.
    const onWindowMove = (e) => {
      if (pointer.inside && !area.contains(e.target)) pointer.inside = false
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(area)
    area.addEventListener('pointermove', onMove)
    area.addEventListener('pointerdown', onMove)
    area.addEventListener('pointerleave', onLeave)
    window.addEventListener('pointermove', onWindowMove)
    return () => {
      window.removeEventListener('pointermove', onWindowMove)
      cancelAnimationFrame(raf)
      ro.disconnect()
      area.removeEventListener('pointermove', onMove)
      area.removeEventListener('pointerdown', onMove)
      area.removeEventListener('pointerleave', onLeave)
    }
  }, [figure])

  return (
    <figure className="relative mx-auto w-full max-w-sm rotate-2 transition-transform duration-700 hover:rotate-0 select-none">
      <img src={src} alt={alt} className="block w-full rounded-sm shadow-[0_20px_60px_rgba(0,0,0,0.6)]" draggable={false} />

      {figure && (
        <div ref={areaRef} className="absolute cursor-crosshair overflow-hidden" style={INNER}>
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        </div>
      )}

      {figure && (
        <figcaption className="mt-3 text-center text-xs text-slate-500">
          <span className="md:hidden">Tap the photo</span>
          <span className="hidden md:inline">Move your cursor over the photo</span>
        </figcaption>
      )}
    </figure>
  )
}
