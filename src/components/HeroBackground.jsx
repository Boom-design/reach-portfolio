import { useEffect, useMemo, useRef } from 'react'

// Night scene behind the 3D card, in a flat vector style: a big blood moon, shooting stars,
// a lone wolf howling on a far crag in front of the moon, and faceted maroon mountains
// with pine trees. Everything is drawn in code (SVG and canvas), no image files.

// Small seeded random generator so the mountains and trees look the same on every load.
function rng(seed) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const W = 1600 // mountain layers are drawn in a 1600 x 500 box
const H = 500

// Ridge line through evenly spaced peak/valley heights, with midpoint displacement adding small bumps.
function ridge(seed, heights, amp, roughness = 0.5, levels = 5) {
  const rand = rng(seed)
  let pts = [...heights]
  let a = amp
  for (let l = 0; l < levels; l++) {
    const next = []
    for (let i = 0; i < pts.length - 1; i++) {
      next.push(pts[i], (pts[i] + pts[i + 1]) / 2 + (rand() - 0.5) * a)
    }
    next.push(pts[pts.length - 1])
    pts = next
    a *= roughness
  }
  return pts.map((y, i) => [(i / (pts.length - 1)) * W, y])
}

const ridgePath = (pts) => `M0,${H} ${pts.map(([x, y]) => `L${x.toFixed(1)},${y.toFixed(1)}`).join(' ')} L${W},${H} Z`

function ridgeY(pts, x) {
  const f = (x / W) * (pts.length - 1)
  const i = Math.min(pts.length - 2, Math.floor(f))
  return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * (f - i)
}

// Moonlit faces: for every peak, a lighter wedge down its left slope (clipped to the ridge later).
function facets(heights) {
  const step = W / (heights.length - 1)
  let d = ''
  for (let i = 1; i < heights.length - 1; i++) {
    if (heights[i] < heights[i - 1] && heights[i] < heights[i + 1]) {
      const px = i * step
      const py = heights[i]
      const vx = (i - 1) * step
      const vy = heights[i - 1]
      d += `M${px},${py - 20} L${vx + step * 0.1},${vy + 10} L${px - step * 0.08},${vy + (vy - py) * 0.35} Z `
    }
  }
  return d
}

// Pine tree: stacked triangles plus a short trunk. (x, y) is the base of the trunk.
function pine(x, y, h) {
  const w = h * 0.42
  let d = `M${x - h * 0.03},${y} h${h * 0.06} v${-h * 0.14} h${-h * 0.06} Z`
  for (let i = 0; i < 4; i++) {
    const top = y - h + i * h * 0.2
    const bottom = top + h * 0.36
    const hw = w * (0.32 + i * 0.17)
    d += ` M${x},${top} L${x - hw},${bottom} L${x + hw},${bottom} Z`
  }
  return d
}

function treesOnRidge(seed, pts, count, minH, maxH, sink) {
  const rand = rng(seed)
  let d = ''
  for (let i = 0; i < count; i++) {
    const x = rand() * W
    d += pine(x, ridgeY(pts, x) + sink, minH + rand() * (maxH - minH))
  }
  return d
}

// Hand-shaped ranges. The far range dips around the moon so the wolf's crag stands out against it.
const FAR = [300, 190, 250, 140, 230, 200, 240, 220, 250, 120, 210, 130, 200]
const MID = [380, 300, 340, 250, 320, 270, 350, 230, 330, 290, 260, 340, 300]
const NEAR = [440, 420, 430, 400, 425, 410, 435, 405, 420, 430, 410, 425, 440]

// Far crag in front of the moon. Drawn in a 160 x 300 box (from y = -40) where
// 1 unit = 1% of the moon's size, so it always lines up with the moon.
function Crag() {
  return (
    <svg viewBox="0 -40 160 300" className="h-full w-full overflow-visible" aria-hidden="true">
      {/* Crag */}
      <path
        d="M30,160 L36,128 L42,100 L46,82 L52,60 L57,44 L62,30 L67,22 L80,20 L100,19 L110,21 L115,25 L109,32 L112,48 L116,70 L119,96 L124,126 L128,160 L136,260 L22,260 L30,160 Z"
        fill="#1a0507"
      />
      {/* Lit face on the left side */}
      <path d="M36,128 L42,100 L46,82 L52,60 L57,44 L62,30 L67,22 L80,20 L72,38 L65,62 L59,96 L54,130 L50,160 L46,260 L22,260 L30,160 Z" fill="#2a090c" />
      {/* Moonlight catching the crag's top edges */}
      <path
        d="M42,100 L46,82 L52,60 L57,44 L62,30 L67,22 L80,20 L100,19 L110,21 L115,25"
        fill="none"
        stroke="rgba(255,150,120,0.45)"
        strokeWidth="0.7"
      />
      <path d={pine(40, 122, 14) + pine(48, 108, 10) + pine(122, 118, 12)} fill="#120304" />
    </svg>
  )
}

// Howling wolf video standing on the crag top. The video is a navy wolf on a white background
// (no audio track); its parent layer uses `mix-blend-mode: multiply`, which makes the white vanish
// and leaves only the wolf. With reduced motion a still frame is shown instead.
function WolfVideo({ animate }) {
  // Feet sit at 96% of the video's height; this places them on the crag top (75% down the moon).
  const box = 'absolute top-[49.4%] left-[35%] w-[46%]'
  return animate ? (
    <video
      className={box}
      src="/wolf-howl.mp4"
      poster="/wolf-howl.jpg"
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
    />
  ) : (
    <img className={box} src="/wolf-howl.jpg" alt="" />
  )
}

// Shooting stars: spawn at random intervals in the upper sky, streak diagonally with a glowing
// trail that fades out, then disappear. Drawn on a 2D canvas behind the moon and mountains.
function ShootingStars({ max = 2, minDelay = 1800, maxDelay = 5000 }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const stars = []
    let raf = 0
    let timer = 0
    let last = 0
    let dpr = 1

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = canvas.clientWidth * dpr
      canvas.height = canvas.clientHeight * dpr
    }

    const rand = (a, b) => a + Math.random() * (b - a)

    const spawn = () => {
      if (stars.length < max) {
        const w = canvas.width
        const h = canvas.height
        // Mostly fall toward the lower left, sometimes the lower right.
        const left = Math.random() < 0.7
        const angle = (left ? Math.PI - 0.45 : 0.45) + rand(-0.12, 0.12)
        stars.push({
          x: left ? rand(0.3, 1.0) * w : rand(0, 0.7) * w,
          y: rand(0.02, 0.35) * h,
          dx: Math.cos(angle),
          dy: Math.sin(angle),
          speed: h * rand(0.9, 1.4), // px per second
          len: h * rand(0.12, 0.2),
          life: 0,
          maxLife: rand(0.8, 1.4),
        })
        if (!raf) {
          last = performance.now()
          raf = requestAnimationFrame(frame)
        }
      }
      timer = setTimeout(spawn, rand(minDelay, maxDelay))
    }

    const frame = (now) => {
      const dt = Math.min(0.25, (now - last) / 1000)
      last = now
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      for (let i = stars.length - 1; i >= 0; i--) {
        const s = stars[i]
        s.life += dt
        if (s.life >= s.maxLife) {
          stars.splice(i, 1)
          continue
        }
        s.x += s.dx * s.speed * dt
        s.y += s.dy * s.speed * dt
        const t = s.life / s.maxLife
        const alpha = Math.sin(Math.PI * t) // fade in, then out
        const len = s.len * Math.min(1, t * 3) // trail grows in quickly
        const tx = s.x - s.dx * len
        const ty = s.y - s.dy * len

        // Trail: bright at the head, transparent at the tail
        const g = ctx.createLinearGradient(s.x, s.y, tx, ty)
        g.addColorStop(0, `rgba(255,240,230,${alpha})`)
        g.addColorStop(0.3, `rgba(255,190,160,${alpha * 0.6})`)
        g.addColorStop(1, 'rgba(255,170,140,0)')
        ctx.strokeStyle = g
        ctx.lineWidth = 2.4 * dpr
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(s.x, s.y)
        ctx.lineTo(tx, ty)
        ctx.stroke()

        // Glowing head
        const r = 8 * dpr
        const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r)
        glow.addColorStop(0, `rgba(255,255,255,${alpha})`)
        glow.addColorStop(1, 'rgba(255,190,160,0)')
        ctx.fillStyle = glow
        ctx.fillRect(s.x - r, s.y - r, r * 2, r * 2)
      }
      raf = stars.length ? requestAnimationFrame(frame) : 0
    }

    resize()
    window.addEventListener('resize', resize)
    timer = setTimeout(spawn, 1500)
    return () => {
      window.removeEventListener('resize', resize)
      clearTimeout(timer)
      cancelAnimationFrame(raf)
    }
  }, [max, minDelay, maxDelay])

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />
}

// Moon position and size. The crag uses the same box so the wolf always stands in front of the moon.
const MOON_BOX = 'absolute top-[6%] left-[4%] h-[38vw] w-[38vw] md:top-[9%] md:left-[41%] md:h-[44vh] md:w-[44vh]'

function useScene() {
  return useMemo(() => {
    const far = ridge(11, FAR, 50)
    const mid = ridge(23, MID, 40)
    const near = ridge(37, NEAR, 24)
    const stars = []
    const rand = rng(5)
    for (let i = 0; i < 140; i++) {
      stars.push({ x: rand() * 100, y: rand() * 60, r: 0.6 + rand() * 1.3, twinkle: rand() < 0.35, delay: rand() * 6 })
    }
    return {
      far: ridgePath(far),
      farFacets: facets(FAR),
      mid: ridgePath(mid),
      midFacets: facets(MID),
      midTrees: treesOnRidge(41, mid, 60, 16, 30, 10),
      near: ridgePath(near),
      nearTrees: treesOnRidge(53, near, 40, 30, 60, 12),
      stars,
    }
  }, [])
}

export default function HeroBackground({ isMobile, reducedMotion }) {
  const scene = useScene()
  const layers = useRef([])

  // Mouse parallax: each layer moves a little, farther layers move less.
  useEffect(() => {
    if (reducedMotion || isMobile) return
    const target = { x: 0, y: 0 }
    const current = { x: 0, y: 0 }
    let raf = 0
    const onMove = (e) => {
      target.x = e.clientX / window.innerWidth - 0.5
      target.y = e.clientY / window.innerHeight - 0.5
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const tick = () => {
      current.x += (target.x - current.x) * 0.06
      current.y += (target.y - current.y) * 0.06
      layers.current.forEach((el) => {
        if (!el) return
        const depth = Number(el.dataset.depth)
        el.style.transform = `translate3d(${-current.x * depth}px, ${-current.y * depth * 0.5}px, 0)`
      })
      const moving = Math.abs(target.x - current.x) + Math.abs(target.y - current.y) > 0.001
      raf = moving ? requestAnimationFrame(tick) : 0
    }
    window.addEventListener('pointermove', onMove)
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [isMobile, reducedMotion])

  const layer = (depth) => ({
    ref: (el) => (layers.current[depth] = el),
    'data-depth': depth,
  })

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${reducedMotion ? 'reduce-motion' : ''}`}
      style={{ background: 'linear-gradient(180deg, #080102 0%, #250508 40%, #520b10 70%, #7a1716 100%)' }}
      aria-hidden="true"
    >
      {/* Stars */}
      <svg className="absolute inset-0 h-full w-full" {...layer(4)}>
        {scene.stars.slice(0, isMobile ? 70 : 140).map((s, i) => (
          <circle
            key={i}
            cx={`${s.x}%`}
            cy={`${s.y}%`}
            r={s.r}
            fill="#fff"
            opacity={0.8}
            className={s.twinkle ? 'star-twinkle' : undefined}
            style={s.twinkle ? { animationDelay: `${s.delay}s` } : undefined}
          />
        ))}
      </svg>

      {!reducedMotion && <ShootingStars max={isMobile ? 1 : 2} />}

      {/* Moon with a halo ring */}
      <div className={MOON_BOX} {...layer(6)}>
        <div className="absolute -inset-[70%] rounded-full bg-[radial-gradient(circle,rgba(255,80,50,0.28)_0%,transparent_60%)]" />
        <div className="absolute -inset-[16%] rounded-full bg-[rgba(200,40,30,0.3)]" />
        <div className="absolute inset-0 overflow-hidden rounded-full bg-[radial-gradient(circle_at_38%_35%,#ff8a5c_0%,#d8432a_45%,#8e1f14_100%)] shadow-[0_0_110px_rgba(255,70,40,0.55)]">
          <span className="absolute top-[6%] left-[36%] h-[22%] w-[22%] rounded-full bg-[rgba(110,18,10,0.35)]" />
          <span className="absolute top-[12%] left-[64%] h-[10%] w-[10%] rounded-full bg-[rgba(110,18,10,0.35)]" />
          <span className="absolute top-[38%] left-[10%] h-[20%] w-[20%] rounded-full bg-[rgba(110,18,10,0.35)]" />
          <span className="absolute top-[30%] left-[30%] h-[7%] w-[7%] rounded-full bg-[rgba(110,18,10,0.35)]" />
          <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_70%_30%,transparent_55%,rgba(70,8,5,0.45)_100%)]" />
        </div>
      </div>

      {/* Far mountains with moonlit faces */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 h-[66%] w-full md:h-[68%]"
        {...layer(12)}
      >
        <defs>
          <clipPath id="far-clip">
            <path d={scene.far} />
          </clipPath>
        </defs>
        <path d={scene.far} fill="#5a1317" />
        <path d={scene.farFacets} fill="#761c1f" clipPath="url(#far-clip)" />
      </svg>

      {/* Lone wolf on its crag, silhouetted against the moon */}
      <div className={MOON_BOX} {...layer(14)}>
        <div className="absolute top-[15%] left-[-30%] h-[300%] w-[160%]">
          <Crag />
        </div>
      </div>
      {/* Separate layer so the video's multiply blend mixes with the moon and sky behind it */}
      <div className={MOON_BOX} style={{ mixBlendMode: 'multiply' }} {...layer(15)}>
        <WolfVideo animate={!reducedMotion} />
      </div>

      <div className="absolute inset-x-0 bottom-[16%] h-[26%] bg-gradient-to-t from-[rgba(255,90,70,0.16)] to-transparent" />

      {/* Middle mountains with trees */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 h-[50%] w-full"
        {...layer(20)}
      >
        <defs>
          <clipPath id="mid-clip">
            <path d={scene.mid} />
          </clipPath>
        </defs>
        <path d={scene.mid} fill="#3b0b0f" />
        <path d={scene.midFacets} fill="#501115" clipPath="url(#mid-clip)" />
        <path d={scene.midTrees} fill="#2c080b" />
      </svg>
      <div className="absolute inset-x-0 bottom-[6%] h-[20%] bg-gradient-to-t from-[rgba(255,90,70,0.1)] to-transparent" />

      {/* Near hills with trees */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 h-[40%] w-full md:h-[36%]"
        {...layer(32)}
      >
        <path d={scene.near + scene.nearTrees} fill="#1e0609" />
      </svg>
    </div>
  )
}
