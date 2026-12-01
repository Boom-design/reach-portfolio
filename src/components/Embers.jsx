import { useEffect, useRef } from 'react'

// Glowing embers drifting upward behind the page sections, with two soft patches of red fog.
// The canvas is fixed to the screen but only draws below the top of its section, so it never
// covers the hero. It pauses when the sections are off screen; with reduced motion it draws once.
export default function Embers({ reducedMotion, isMobile }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const section = canvas.parentElement
    const ctx = canvas.getContext('2d')
    let w = 0
    let h = 0
    let dpr = 1
    let raf = 0
    let visible = false
    let last = 0

    // Pre-render one glowing dot; every ember is this sprite drawn at its own size and opacity.
    const sprite = document.createElement('canvas')
    sprite.width = sprite.height = 64
    const s = sprite.getContext('2d')
    const g = s.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, 'rgba(255,236,200,1)')
    g.addColorStop(0.18, 'rgba(255,170,90,0.95)')
    g.addColorStop(0.45, 'rgba(255,80,40,0.35)')
    g.addColorStop(1, 'rgba(255,40,20,0)')
    s.fillStyle = g
    s.fillRect(0, 0, 64, 64)

    const count = isMobile ? 28 : 60
    const rand = (a, b) => a + Math.random() * (b - a)
    const spawn = (ember, anywhere) => {
      ember.x = rand(0, w)
      ember.y = anywhere ? rand(0, h) : h + rand(10, 60)
      ember.size = rand(6, 18) * dpr // sprite size in pixels; the bright core is about a fifth of it
      ember.speed = rand(14, 40) * dpr // upward, px per second
      ember.sway = rand(10, 30) * dpr
      ember.phase = rand(0, Math.PI * 2)
      ember.flicker = rand(2, 5)
      ember.alpha = rand(0.35, 0.9)
      return ember
    }
    const embers = []

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = canvas.width = Math.round(window.innerWidth * dpr)
      h = canvas.height = Math.round(window.innerHeight * dpr)
      embers.length = 0
      for (let i = 0; i < count; i++) embers.push(spawn({}, true))
    }

    const draw = (t, dt) => {
      ctx.clearRect(0, 0, w, h)
      // Only draw below the top of the section (the hero sits above it).
      const top = Math.max(0, section.getBoundingClientRect().top * dpr)
      if (top >= h) return
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, top, w, h - top)
      ctx.clip()

      // Two slow-moving patches of red fog
      for (const [fx, fy, fr, speed] of [
        [0.2, 0.75, 0.55, 0.05],
        [0.8, 0.35, 0.45, -0.04],
      ]) {
        const x = (fx + Math.sin(t * speed) * 0.08) * w
        const y = fy * h
        const r = fr * Math.max(w, h)
        const fog = ctx.createRadialGradient(x, y, 0, x, y, r)
        fog.addColorStop(0, 'rgba(150,20,25,0.16)')
        fog.addColorStop(1, 'rgba(150,20,25,0)')
        ctx.fillStyle = fog
        ctx.fillRect(0, top, w, h - top)
      }

      ctx.globalCompositeOperation = 'lighter'
      for (const e of embers) {
        e.y -= e.speed * dt
        if (e.y < -40) spawn(e, false)
        const x = e.x + Math.sin(t * 0.8 + e.phase) * e.sway
        // Flicker, and fade out as the ember nears the top of the screen.
        const fade = Math.min(1, e.y / (h * 0.25))
        ctx.globalAlpha = Math.max(0, e.alpha * fade * (0.7 + 0.3 * Math.sin(t * e.flicker + e.phase)))
        ctx.drawImage(sprite, x - e.size / 2, e.y - e.size / 2, e.size, e.size)
      }
      ctx.restore()
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    }

    const frame = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      draw(now / 1000, dt)
      raf = visible ? requestAnimationFrame(frame) : 0
    }

    const start = () => {
      if (reducedMotion) return draw(0, 0)
      if (!raf) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }

    resize()
    // Run only while some of the sections are on screen.
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
    })
    observer.observe(section)
    const onResize = () => {
      resize()
      if (reducedMotion) draw(0, 0)
    }
    // A static (reduced motion) frame still has to follow the section edge while scrolling.
    const onScroll = () => reducedMotion && visible && draw(0, 0)
    window.addEventListener('resize', onResize)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [reducedMotion, isMobile])

  return <canvas ref={ref} className="pointer-events-none fixed inset-0 -z-10 h-full w-full" aria-hidden="true" />
}
